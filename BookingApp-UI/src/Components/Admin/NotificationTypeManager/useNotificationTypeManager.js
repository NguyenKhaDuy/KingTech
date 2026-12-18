import { useState, useEffect, useRef } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
const EMPTY_FORM = { type: '', description: '' };
export default function useNotificationTypeManager() {
    const [data, setData] = useState([]),
        [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(1);
    const [modalOpen, setModalOpen] = useState(false),
        [editing, setEditing] = useState(null),
        [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ ...EMPTY_FORM }),
        [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
    const [search, setSearch] = useState(''),
        [error, setError] = useState('');
    const { showToast } = useToast();
    const requestRef = useRef(null),
        mutationRef = useRef(false);
    const loadData = async (pageIndex = 0) => {
        requestRef.current?.abort();
        const controller = new AbortController();
        requestRef.current = controller;
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/notification-type/', {
                params: { pageNo: pageIndex + 1 },
                signal: controller.signal,
            });
            if (controller.signal.aborted) return;
            const json = res.data;
            setData(Array.isArray(json?.data) ? json.data : []);
            setPage(Math.max(0, (Number(json?.current_page) || pageIndex + 1) - 1));
            setTotalPages(Math.max(1, Number(json?.total_page) || 1));
        } catch (e) {
            if (controller.signal.aborted || e.code === 'ERR_CANCELED') return;
            const message = e.response?.data?.message || 'Không thể tải danh sách loại thông báo!';
            setError(message);
            setData([]);
            showToast(message, 'error');
        } finally {
            if (!controller.signal.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        loadData(0);
        return () => requestRef.current?.abort();
    }, []);
    const openAdd = () => {
        setEditing(null);
        setForm({ ...EMPTY_FORM });
        setModalOpen(true);
    };
    const openEdit = (item) => {
        setEditing(item.id);
        setForm({ type: item.type || '', description: item.description || '' });
        setModalOpen(true);
    };
    const handleSave = async () => {
        if (loading || mutationRef.current) return;
        if (!form.type.trim()) {
            showToast('Loại thông báo không được để trống!', 'error');
            return;
        }
        const isEdit = editing != null,
            payload = { type: form.type.trim(), description: form.description.trim() };
        mutationRef.current = true;
        setLoading(true);
        try {
            if (isEdit) await apiClient.put('/admin/notification-type/', { id: editing, ...payload });
            else await apiClient.post('/admin/notification-type/', payload);
            setModalOpen(false);
            setEditing(null);
            showToast(isEdit ? 'Cập nhật thành công!' : 'Thêm thành công!', 'success');
            await loadData(page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Lưu không thành công!', 'error');
        } finally {
            mutationRef.current = false;
            setLoading(false);
        }
    };
    const confirmDeleteAction = async () => {
        const id = confirmDelete.id;
        if (loading || mutationRef.current || id == null) return;
        mutationRef.current = true;
        setLoading(true);
        try {
            await apiClient.delete(`/admin/notification-type/id-type=${encodeURIComponent(id)}`);
            setConfirmDelete({ open: false, id: null });
            showToast('Xóa thành công!', 'success');
            await loadData(data.length === 1 && page > 0 ? page - 1 : page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Xóa thất bại!', 'error');
        } finally {
            mutationRef.current = false;
            setLoading(false);
        }
    };
    const keyword = search.trim().toLowerCase();
    const filtered = data.filter((item) =>
        [item.type, item.description, item.id].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(keyword),
        ),
    );
    return {
        data,
        filtered,
        search,
        setSearch,
        error,
        page,
        totalPages,
        modalOpen,
        setModalOpen,
        editing,
        loading,
        form,
        setForm,
        confirmDelete,
        setConfirmDelete,
        loadData,
        openAdd,
        openEdit,
        handleSave,
        confirmDeleteAction,
    };
}
