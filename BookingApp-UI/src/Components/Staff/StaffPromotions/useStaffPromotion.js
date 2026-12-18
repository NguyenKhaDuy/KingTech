import { useState, useEffect, useRef, useContext, useCallback } from 'react';
import apiClient from '../../../utils/apiClient';
import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext';
import { emptyPromotion, dateInput, errorMessage, normalize } from './promotionUtils';
export default function useStaffPromotion(staffId) {
    const { user } = useContext(UserContext);
    const { showToast } = useToast();
    const [rows, setRows] = useState([]),
        [page, setPage] = useState(1),
        [totalPages, setTotalPages] = useState(0),
        [search, setSearch] = useState(''),
        [status, setStatus] = useState(''),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(''),
        [revision, setRevision] = useState(0);
    const [modal, setModal] = useState(null),
        [form, setForm] = useState(() => ({ ...emptyPromotion })),
        [detail, setDetail] = useState(null),
        [busy, setBusy] = useState(false),
        [modalError, setModalError] = useState(''),
        [statuses, setStatuses] = useState([]),
        [services, setServices] = useState([]);
    const lock = useRef(false);
    const refresh = useCallback(() => setRevision((v) => v + 1), []);
    useEffect(() => {
        const c = new AbortController();
        setLoading(true);
        setError('');
        apiClient
            .get('/admin/promotions', { params: { pageNo: page }, signal: c.signal })
            .then(({ data }) => {
                if (c.signal.aborted) return;
                if (!Array.isArray(data?.data)) throw new Error('Danh sách không hợp lệ.');
                setRows(data.data);
                setTotalPages(Number(data.total_page) || 0);
            })
            .catch((e) => {
                if (!c.signal.aborted) {
                    setRows([]);
                    setError(errorMessage(e));
                }
            })
            .finally(() => {
                if (!c.signal.aborted) setLoading(false);
            });
        return () => c.abort();
    }, [page, revision]);
    const loadOptions = async (create) => {
        const { data } = await apiClient.get('/admin/status/promotion');
        const list = data?.data ?? data;
        if (!Array.isArray(list)) throw new Error('Danh sách trạng thái không hợp lệ.');
        setStatuses(list);
        if (create) {
            const { data: s } = await apiClient.get('/service/all/');
            const items = s?.data ?? s?.content ?? s;
            if (!Array.isArray(items)) throw new Error('Danh sách dịch vụ không hợp lệ.');
            setServices(items);
        }
    };
    const openCreate = async () => {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        setModal('create');
        setForm({ ...emptyPromotion, idServices: [] });
        setDetail(null);
        setModalError('');
        try {
            await loadOptions(true);
        } catch (e) {
            setModalError(errorMessage(e));
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const openDetail = async (row, mode = 'detail') => {
        if (lock.current) return;
        lock.current = true;
        setBusy(true);
        setModal(mode);
        setDetail(null);
        setForm({ ...emptyPromotion });
        setModalError('');
        try {
            const { data } = await apiClient.get(`/admin/promotion/id=${encodeURIComponent(row.idPromotion)}`);
            const item = data?.data ?? data;
            if (!item?.idPromotion) throw new Error('Không tìm thấy chương trình.');
            setDetail(item);
            setForm({
                ...emptyPromotion,
                ...Object.fromEntries(
                    Object.keys(emptyPromotion)
                        .filter((k) => k !== 'idServices')
                        .map((k) => [k, item[k] ?? emptyPromotion[k]]),
                ),
                startDate: dateInput(item.startDate),
                endDate: dateInput(item.endDate),
            });
            if (mode === 'edit') await loadOptions(false);
        } catch (e) {
            setModalError(errorMessage(e));
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const close = () => {
        if (!lock.current) setModal(null);
    };
    const save = async (e) => {
        e.preventDefault();
        if (lock.current || !['create', 'edit'].includes(modal) || modalError) return;
        let stored;
        try {
            stored = JSON.parse(localStorage.getItem('user') || 'null');
        } catch {}
        const id_user = staffId || user?.id_user || user?.idUser || stored?.id_user || stored?.idUser;
        const warn = (m) => showToast(m, 'warning');
        if (!id_user) return showToast('Không tìm thấy ID nhân viên.', 'error');
        if (
            !form.name.trim() ||
            !form.description.trim() ||
            !form.startDate ||
            !form.endDate ||
            !statuses.includes(form.promotionStatus)
        )
            return warn('Vui lòng nhập đầy đủ thông tin.');
        if (form.endDate < form.startDate) return warn('Ngày kết thúc phải từ ngày bắt đầu.');
        const keys = ['discountValue', 'maxDiscount', 'minOrderValue', 'totalQuantity'];
        if (
            keys.some((k) => form[k] === '' || !Number.isSafeInteger(Number(form[k])) || Number(form[k]) < 0) ||
            Number(form.discountValue) <= 0 ||
            Number(form.discountValue) > 100 ||
            Number(form.totalQuantity) <= 0
        )
            return warn('Giá trị giảm và số lượng phải dương; các số phải là số nguyên hợp lệ.');
        if (modal === 'create' && !form.idServices.length) return warn('Vui lòng chọn dịch vụ áp dụng.');
        if (modal === 'edit' && !form.idPromotion) return warn('Thiếu ID chương trình.');
        const payload = {
            idPromotion: form.idPromotion,
            name: form.name.trim(),
            description: form.description.trim(),
            startDate: form.startDate,
            endDate: form.endDate,
            promotionStatus: form.promotionStatus,
            id_user,
            ...Object.fromEntries(keys.map((k) => [k, Number(form[k])])),
        };
        if (modal === 'create') payload.idServices = form.idServices;
        lock.current = true;
        setBusy(true);
        try {
            if (modal === 'create') {
                await apiClient.post('/admin/promotion', payload);
                setPage(1);
            } else await apiClient.put('/admin/promotion', payload);
            showToast(
                modal === 'create' ? 'Thêm chương trình thành công!' : 'Cập nhật chương trình thành công!',
                'success',
            );
            setModal(null);
            refresh();
        } catch (e) {
            showToast(errorMessage(e), 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const filtered = rows.filter(
        (r) =>
            (!status || r.promotionStatus === status) &&
            normalize([r.name, r.description, r.staffName, r.idPromotion].join(' ')).includes(normalize(search)),
    );
    return {
        rows,
        filtered,
        page,
        setPage,
        totalPages,
        search,
        setSearch,
        status,
        setStatus,
        loading,
        error,
        refresh,
        modal,
        form,
        setForm,
        detail,
        busy,
        modalError,
        statuses,
        services,
        openCreate,
        openDetail,
        close,
        save,
    };
}
