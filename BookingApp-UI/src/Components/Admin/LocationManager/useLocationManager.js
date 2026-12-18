import { useState, useEffect, useRef, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
const PROVINCE_API = 'https://provinces.open-api.vn/api';
const empty = () => ({ province: '', district: '', ward: '' });
export default function useLocationManager() {
    const { user } = useContext(UserContext);
    let storedUser = null;
    try {
        storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {}
    const staffId = user?.id_user || user?.idUser || storedUser?.id_user || storedUser?.idUser || '';
    const staffName = user?.full_name || user?.fullName || storedUser?.full_name || storedUser?.fullName || '';
    const [locations, setLocations] = useState([]),
        [page, setPage] = useState(1),
        [totalPage, setTotalPage] = useState(1),
        [search, setSearch] = useState(''),
        [loading, setLoading] = useState(false),
        [error, setError] = useState('');
    const [modalOpen, setModalOpen] = useState(false),
        [editing, setEditing] = useState(null),
        [form, setForm] = useState(empty);
    const [provinces, setProvinces] = useState([]),
        [districts, setDistricts] = useState([]),
        [wards, setWards] = useState([]);
    const [addressLoading, setAddressLoading] = useState(false),
        [addressError, setAddressError] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false),
        [deleteId, setDeleteId] = useState(null);
    const listRef = useRef(null),
        addressRef = useRef(null),
        busy = useRef(false);
    const { showToast } = useToast();
    const loadData = async (pageNo = 1) => {
        listRef.current?.abort();
        const c = new AbortController();
        listRef.current = c;
        setLoading(true);
        setError('');
        try {
            const { data: json } = await apiClient.get('/admin/location/', { params: { pageNo }, signal: c.signal });
            if (c.signal.aborted) return;
            setLocations(Array.isArray(json?.data) ? json.data : []);
            setTotalPage(Math.max(1, Number(json?.total_page) || 1));
            setPage(Number(json?.current_page) || pageNo);
        } catch (e) {
            if (!c.signal.aborted) {
                setLocations([]);
                setError(e.response?.data?.message || 'Không thể tải danh sách vị trí.');
            }
        } finally {
            if (!c.signal.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        loadData(1);
        return () => {
            listRef.current?.abort();
            addressRef.current?.abort();
        };
    }, []);
    const addressTask = async (task) => {
        addressRef.current?.abort();
        const c = new AbortController();
        addressRef.current = c;
        setAddressLoading(true);
        setAddressError('');
        try {
            await task(c.signal);
        } catch (e) {
            if (!c.signal.aborted) setAddressError(e.message || 'Không thể tải địa chỉ.');
        } finally {
            if (!c.signal.aborted) setAddressLoading(false);
        }
    };
    const fetchItems = async (path, key, signal) => {
        const res = await fetch(PROVINCE_API + path, { signal });
        if (!res.ok) throw new Error('Không thể tải danh sách địa chỉ. Vui lòng mở lại biểu mẫu.');
        const json = await res.json();
        const items = key ? json[key] : json;
        if (!Array.isArray(items)) throw new Error('Dữ liệu địa chỉ không hợp lệ.');
        return items;
    };
    const openModal = (item = null) => {
        setEditing(item);
        setModalOpen(true);
        setDistricts([]);
        setWards([]);
        setForm(
            item ? { province: item.conscious || '', district: item.district || '', ward: item.ward || '' } : empty(),
        );
        addressTask(async (signal) => {
            const ps = await fetchItems('/p/', null, signal);
            if (signal.aborted) return;
            setProvinces(ps);
            if (!item) return;
            const p = ps.find((x) => x.name === item.conscious);
            if (!p) throw new Error('Tỉnh thành đã lưu không có trong danh mục hiện tại.');
            const ds = await fetchItems(`/p/${p.code}?depth=2`, 'districts', signal);
            if (signal.aborted) return;
            setDistricts(ds);
            const d = ds.find((x) => x.name === item.district);
            if (!d) throw new Error('Quận huyện đã lưu không có trong danh mục hiện tại.');
            const ws = await fetchItems(`/d/${d.code}?depth=2`, 'wards', signal);
            if (!signal.aborted) setWards(ws);
        });
    };
    const closeModal = () => {
        addressRef.current?.abort();
        setAddressLoading(false);
        setAddressError('');
        setModalOpen(false);
        setEditing(null);
        setForm(empty());
        setDistricts([]);
        setWards([]);
    };
    const handleProvinceChange = (e) => {
        const name = e.target.value;
        setForm({ province: name, district: '', ward: '' });
        setDistricts([]);
        setWards([]);
        addressTask(async (signal) => {
            const p = provinces.find((x) => x.name === name);
            if (p) {
                const ds = await fetchItems(`/p/${p.code}?depth=2`, 'districts', signal);
                if (!signal.aborted) setDistricts(ds);
            }
        });
    };
    const handleDistrictChange = (e) => {
        const name = e.target.value;
        setForm((p) => ({ ...p, district: name, ward: '' }));
        setWards([]);
        addressTask(async (signal) => {
            const d = districts.find((x) => x.name === name);
            if (d) {
                const ws = await fetchItems(`/d/${d.code}?depth=2`, 'wards', signal);
                if (!signal.aborted) setWards(ws);
            }
        });
    };
    const handleSave = async () => {
        if (loading || busy.current || addressLoading) return;
        if (!form.province || !form.district || !form.ward) {
            showToast('Vui lòng nhập đủ thông tin!', 'error');
            return;
        }
        if (!staffId) {
            showToast('Không tìm thấy ID người đăng nhập.', 'error');
            return;
        }
        busy.current = true;
        setLoading(true);
        try {
            const payload = {
                id_location: editing?.id_location ?? null,
                district: form.district,
                ward: form.ward,
                conscious: form.province,
                id_user: String(staffId),
            };
            if (editing) await apiClient.put('/admin/location/', payload);
            else await apiClient.post('/admin/location/', payload);
            showToast(editing ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
            closeModal();
            await loadData(page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Thao tác thất bại!', 'error');
        } finally {
            busy.current = false;
            setLoading(false);
        }
    };
    const handleDelete = (id) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const confirmDelete = async () => {
        if (loading || busy.current || deleteId == null) return;
        busy.current = true;
        setLoading(true);
        try {
            await apiClient.delete(`/admin/location/id-location=${encodeURIComponent(deleteId)}`);
            showToast('Xóa thành công!', 'success');
            setConfirmOpen(false);
            setDeleteId(null);
            await loadData(locations.length === 1 && page > 1 ? page - 1 : page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Xóa thất bại!', 'error');
        } finally {
            busy.current = false;
            setLoading(false);
        }
    };
    const keyword = search.trim().toLowerCase();
    const filtered = locations.filter((x) =>
        [x.district, x.ward, x.conscious, x.staffName, x.idStaff].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(keyword),
        ),
    );
    return {
        staffId,
        staffName,
        locations,
        page,
        totalPage,
        search,
        setSearch,
        loading,
        error,
        modalOpen,
        editing,
        form,
        setForm,
        provinces,
        districts,
        wards,
        addressLoading,
        addressError,
        confirmOpen,
        setConfirmOpen,
        deleteTarget: locations.find((x) => x.id_location === deleteId),
        filtered,
        loadData,
        openModal,
        closeModal,
        handleProvinceChange,
        handleDistrictChange,
        handleSave,
        handleDelete,
        confirmDelete,
    };
}
