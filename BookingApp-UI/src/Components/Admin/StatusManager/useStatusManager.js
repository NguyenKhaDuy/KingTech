import { useEffect, useState, useRef } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
export default function useStatusManager() {
    const { showToast } = useToast();
    const [statuses, setStatuss] = useState([]),
        [loading, setLoading] = useState(true),
        [busy, setBusy] = useState(false),
        [error, setError] = useState(''),
        [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false),
        [editData, setEditData] = useState(null),
        [nameStatus, setNameStatus] = useState(''),
        [confirmOpen, setConfirmOpen] = useState(false),
        [deleteId, setDeleteId] = useState(null),
        [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(0);
    const [description, setDescription] = useState('');
    const request = useRef(null),
        lock = useRef(false);
    const loadData = async (pageIndex = 0) => {
        request.current?.abort();
        const c = new AbortController();
        request.current = c;
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/status/', { params: { pageNo: pageIndex + 1 }, signal: c.signal });
            if (c.signal.aborted) return;
            const json = res.data;
            setStatuss(Array.isArray(json?.data) ? json.data : []);
            setTotalPages(Math.max(0, Number(json?.total_page) || 0));
            setPage(pageIndex);
        } catch (e) {
            if (c.signal.aborted || e.code === 'ERR_CANCELED') return;
            const msg = e.response?.data?.message || 'Không thể tải dữ liệu trạng thái!';
            setError(msg);
            setStatuss([]);
            showToast(msg, 'error');
        } finally {
            if (!c.signal.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        loadData();
        return () => request.current?.abort();
    }, []);
    const openAdd = () => {
        setEditData(null);
        setNameStatus('');
        setDescription('');
        setModalOpen(true);
    };
    const openEdit = (item) => {
        setEditData(item);
        setNameStatus(item.nameStatus || '');
        setDescription(item.description || '');
        setModalOpen(true);
    };
    const saveModal = async () => {
        if (lock.current || loading) return;
        if (!nameStatus.trim()) {
            showToast('Tên trạng thái không được để trống!', 'error');
            return;
        }
        const payload = {
            id_status: editData?.id_status,
            nameStatus: nameStatus.trim(),
            description: description.trim(),
        };
        lock.current = true;
        setBusy(true);
        try {
            if (editData) await apiClient.put('/admin/status/', payload);
            else await apiClient.post('/admin/status/', payload);
            showToast(editData ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
            setModalOpen(false);
            await loadData(page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Lưu thất bại!', 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const openDeleteConfirm = (id) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const deleteStatus = async () => {
        if (lock.current || loading || deleteId == null) return;
        lock.current = true;
        setBusy(true);
        try {
            await apiClient.delete(`/admin/status/id-status=${encodeURIComponent(deleteId)}`);
            showToast('Xóa trạng thái thành công!', 'success');
            setConfirmOpen(false);
            setDeleteId(null);
            await loadData(statuses.length === 1 && page > 0 ? page - 1 : page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Xóa thất bại!', 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const filtered = statuses.filter((s) =>
        [s.nameStatus, s.id_status, s.description].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
    return {
        statuses,
        filtered,
        search,
        setSearch,
        loading,
        busy,
        error,
        modalOpen,
        setModalOpen,
        editData,
        nameStatus,
        setNameStatus,
        description,
        setDescription,
        confirmOpen,
        setConfirmOpen,
        page,
        totalPages,
        loadData,
        openAdd,
        openEdit,
        saveModal,
        openDeleteConfirm,
        deleteStatus,
        deleteTarget: statuses.find((s) => s.id_status === deleteId),
    };
}
