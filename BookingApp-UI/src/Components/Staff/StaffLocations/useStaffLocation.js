import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../../../Context/ToastContext';
import apiClient from '../../../utils/apiClient';
import { emptyLocation, errorMessage, normalize, readStaffId } from './locationUtils';

const endpoint = '/admin/location/';
const PROVINCE_API = 'https://provinces.open-api.vn/api';

export default function useStaffLocation(staffId) {
    const { showToast } = useToast();
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);

    const [modal, setModal] = useState(null);
    const [form, setForm] = useState(() => ({ ...emptyLocation }));
    const [detail, setDetail] = useState(null);
    const [busy, setBusy] = useState(false);
    const [modalError, setModalError] = useState('');
    const [notice, setNotice] = useState('');

    // Danh sách địa chỉ
    const [provinces, setProvinces] = useState([]);
    const [districts, setDistricts] = useState([]);
    const [wards, setWards] = useState([]);

    const [addressLoading, setAddressLoading] = useState(false);
    const [addressError, setAddressError] = useState('');

    const addressRef = useRef(null);
    const busyRef = useRef(false);

    const refresh = useCallback(() => {
        setRevision((v) => v + 1);
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError('');
        setRows([]);

        apiClient
            .get(endpoint, {
                params: { pageNo: page },
                signal: controller.signal,
            })
            .then((res) => {
                if (controller.signal.aborted) return;

                const body = res.data;

                if (!Array.isArray(body?.data)) {
                    throw new Error('Dữ liệu danh sách không hợp lệ.');
                }

                setRows(body.data);
                setTotalPages(Number(body.total_page) || 0);
            })
            .catch((e) => {
                if (!controller.signal.aborted) {
                    setError(errorMessage(e));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [page, revision]);

    useEffect(() => {
        return () => {
            addressRef.current?.abort();
        };
    }, []);

    const filtered = rows.filter((row) =>
        normalize([row.conscious, row.district, row.ward, row.staffName, row.id_location].join(' ')).includes(
            normalize(search),
        ),
    );

    const fetchItems = async (path, key, signal) => {
        const response = await fetch(PROVINCE_API + path, {
            signal,
            headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
            throw new Error('Không thể tải danh sách địa chỉ.');
        }

        const json = await response.json();
        const items = key ? json[key] : json;

        if (!Array.isArray(items)) {
            throw new Error('Dữ liệu địa chỉ không hợp lệ.');
        }

        return items;
    };

    const addressTask = async (task) => {
        addressRef.current?.abort();

        const controller = new AbortController();
        addressRef.current = controller;

        setAddressLoading(true);
        setAddressError('');

        try {
            await task(controller.signal);
        } catch (e) {
            if (!controller.signal.aborted) {
                setAddressError(e.message || 'Không thể tải địa chỉ.');
            }
        } finally {
            if (!controller.signal.aborted) {
                setAddressLoading(false);
            }
        }
    };

    const loadAddresses = async (item = null) => {
        setDistricts([]);
        setWards([]);

        await addressTask(async (signal) => {
            // Lấy danh sách tỉnh/thành phố
            const ps = await fetchItems('/p/', null, signal);

            if (signal.aborted) return;

            setProvinces(ps);

            // Thêm mới chỉ cần tải tỉnh/thành phố
            if (!item) return;

            // Tìm tỉnh/thành phố đã lưu
            const province = ps.find((p) => p.name === item.conscious);

            if (!province) {
                throw new Error('Tỉnh/thành phố đã lưu không có trong danh mục hiện tại.');
            }

            // Lấy danh sách quận/huyện
            const ds = await fetchItems(`/p/${province.code}?depth=2`, 'districts', signal);

            if (signal.aborted) return;

            setDistricts(ds);

            // Tìm quận/huyện đã lưu
            const district = ds.find((d) => d.name === item.district);

            if (!item.district) return;
            if (!district) {
                throw new Error('Quận/huyện đã lưu không có trong danh mục hiện tại.');
            }

            // Lấy danh sách phường/xã
            const ws = await fetchItems(`/d/${district.code}?depth=2`, 'wards', signal);

            if (signal.aborted) return;

            setWards(ws);

            if (item.ward && !ws.some((w) => w.name === item.ward)) {
                throw new Error('Phường/xã đã lưu không có trong danh mục hiện tại.');
            }
        });
    };

    const retryAddresses = () => {
        if (busyRef.current || addressLoading) return;
        return loadAddresses(form.conscious ? form : null);
    };

    const handleProvinceChange = (e) => {
        const name = e.target.value;

        setForm((prev) => ({
            ...prev,
            conscious: name,
            district: '',
            ward: '',
        }));

        setDistricts([]);
        setWards([]);

        addressTask(async (signal) => {
            const province = provinces.find((p) => p.name === name);

            if (!province) return;

            const ds = await fetchItems(`/p/${province.code}?depth=2`, 'districts', signal);

            if (!signal.aborted) {
                setDistricts(ds);
            }
        });
    };

    const handleDistrictChange = (e) => {
        const name = e.target.value;

        setForm((prev) => ({
            ...prev,
            district: name,
            ward: '',
        }));

        setWards([]);

        addressTask(async (signal) => {
            const district = districts.find((d) => d.name === name);

            if (!district) return;

            const ws = await fetchItems(`/d/${district.code}?depth=2`, 'wards', signal);

            if (!signal.aborted) {
                setWards(ws);
            }
        });
    };

    const handleWardChange = (e) => {
        setForm((prev) => ({
            ...prev,
            ward: e.target.value,
        }));
    };

    const openCreate = () => {
        if (busyRef.current) return;

        setForm({ ...emptyLocation });
        setDetail(null);
        setModalError('');
        setAddressError('');
        setProvinces([]);
        setModal('create');

        loadAddresses();
    };

    const openDetail = async (row, mode = 'detail') => {
        if (busyRef.current) return;

        busyRef.current = true;

        setBusy(true);
        setModalError('');
        setAddressError('');
        setDetail(null);
        setForm({ ...emptyLocation });
        setModal(mode);

        try {
            const res = await apiClient.get(`${endpoint}id-location=${encodeURIComponent(row.id_location)}`);

            const item = res.data?.data ?? res.data;

            if (!item?.id_location) {
                throw new Error('Không tìm thấy vị trí.');
            }

            setDetail(item);

            setForm({
                id_location: item.id_location,
                conscious: item.conscious ?? '',
                district: item.district ?? '',
                ward: item.ward ?? '',
            });

            // Chỉ tải danh mục địa chỉ khi cập nhật
            if (mode === 'edit') {
                await loadAddresses(item);
            }
        } catch (e) {
            setModalError(errorMessage(e));
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    };

    const resetModal = () => {
        addressRef.current?.abort();

        setAddressLoading(false);
        setAddressError('');
        setModalError('');
        setModal(null);
        setDetail(null);
        setForm({ ...emptyLocation });
        setDistricts([]);
        setWards([]);
    };

    const close = () => {
        if (busyRef.current) return;

        resetModal();
    };

    const save = async (event) => {
        event?.preventDefault();

        if (busyRef.current || addressLoading || (modal !== 'create' && modal !== 'edit')) {
            return;
        }

        setModalError('');

        const id_user = staffId || readStaffId();

        const payload = {
            id_location: form.id_location || null,
            conscious: form.conscious.trim(),
            district: form.district.trim(),
            ward: form.ward.trim(),
            id_user,
        };

        if (!id_user) {
            showToast('Không tìm thấy ID nhân viên. Vui lòng đăng nhập lại!', 'error');
            return;
        }

        if (!payload.conscious || !payload.district || !payload.ward) {
            showToast('Vui lòng chọn đầy đủ tỉnh/thành phố, quận/huyện và phường/xã!', 'warning');
            return;
        }

        if (
            addressError ||
            !provinces.some((p) => p.name === payload.conscious) ||
            !districts.some((d) => d.name === payload.district) ||
            !wards.some((w) => w.name === payload.ward)
        ) {
            showToast('Địa chỉ không hợp lệ. Vui lòng chọn lại địa chỉ!', 'warning');
            return;
        }

        if (modal === 'edit' && !payload.id_location) {
            showToast('Không tìm thấy ID vị trí!', 'error');
            return;
        }

        busyRef.current = true;
        setBusy(true);

        try {
            if (modal === 'create') {
                await apiClient.post(endpoint, payload);

                showToast('Thêm vị trí thành công!', 'success');
                setPage(1);
            } else {
                await apiClient.put(endpoint, payload);

                showToast('Cập nhật vị trí thành công!', 'success');
            }

            resetModal();
            refresh();
        } catch (e) {
            console.error('Save location error:', e);
            showToast(
                e.response?.data?.message ||
                    (modal === 'create' ? 'Thêm vị trí thất bại!' : 'Cập nhật vị trí thất bại!'),
                'error',
            );
        } finally {
            busyRef.current = false;
            setBusy(false);
        }
    };

    return {
        rows,
        filtered,
        page,
        setPage,
        totalPages,
        search,
        setSearch,
        loading,
        error,
        refresh,

        modal,
        form,
        setForm,
        detail,
        busy,
        modalError,
        notice,
        setNotice,

        provinces,
        districts,
        wards,
        addressLoading,
        addressError,
        retryAddresses,

        handleProvinceChange,
        handleDistrictChange,
        handleWardChange,

        openCreate,
        openDetail,
        close,
        save,
    };
}
