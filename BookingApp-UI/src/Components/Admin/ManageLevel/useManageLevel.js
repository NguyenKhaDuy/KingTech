import { useEffect, useState } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
export default function useManageLevel() {
    const [levels, setLevels] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(false);
    const [confirmDeleteId, setConfirmDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [formData, setFormData] = useState({ id_level: null, level: '', description: '' });
    const { showToast } = useToast();
    const loadData = async (pageNum = 1, signal) => {
        try {
            setLoading(true);
            const res = await apiClient.get('/admin/level/', { params: { pageNo: pageNum }, signal });
            if (signal?.aborted) return;
            const data = res.data;
            setLevels(Array.isArray(data?.data) ? data.data : []);
            setPage(Number(data?.current_page) || pageNum);
            setTotalPages(Math.max(0, Number(data?.total_page) || 0));
        } catch (error) {
            if (signal?.aborted || error.code === 'ERR_CANCELED') return;
            showToast(error.response?.data?.message || 'Không thể tải danh sách cấp bậc!', 'error');
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        const controller = new AbortController();
        loadData(1, controller.signal);
        return () => controller.abort();
    }, []);
    const handleAdd = () => {
        setIsEdit(false);
        setFormData({ id_level: null, level: '', description: '' });
        setModalOpen(true);
    };
    const handleEdit = (item) => {
        setIsEdit(true);
        setFormData({ id_level: item.id_level, level: item.level ?? '', description: item.description ?? '' });
        setModalOpen(true);
    };
    const handleSave = async () => {
        if (loading) return;
        if (!String(formData.level ?? '').trim()) {
            showToast('Vui lòng nhập tên cấp bậc!', 'error');
            return;
        }
        try {
            setLoading(true);
            const payload = { ...formData, level: formData.level.trim() };
            if (isEdit) await apiClient.put('/admin/level/', payload);
            else await apiClient.post('/admin/level/', payload);
            setModalOpen(false);
            showToast(isEdit ? 'Cập nhật cấp bậc thành công!' : 'Thêm cấp bậc thành công!', 'success');
            await loadData(page);
        } catch (error) {
            showToast(error.response?.data?.message || error.message || 'Lưu cấp bậc thất bại!', 'error');
        } finally {
            setLoading(false);
        }
    };
    const handleDelete = async (id) => {
        if (loading || id == null) return;
        try {
            setLoading(true);
            await apiClient.delete(`/admin/level/id-level=${encodeURIComponent(id)}`);
            setConfirmDeleteId(null);
            showToast('Xóa cấp bậc thành công!', 'success');
            await loadData(levels.length === 1 && page > 1 ? page - 1 : page);
        } catch (error) {
            showToast(error.response?.data?.message || error.message || 'Xóa cấp bậc thất bại!', 'error');
        } finally {
            setLoading(false);
        }
    };
    return {
        levels,
        page,
        totalPages,
        loading,
        confirmDeleteId,
        setConfirmDeleteId,
        modalOpen,
        setModalOpen,
        isEdit,
        formData,
        setFormData,
        loadData,
        handleAdd,
        handleEdit,
        handleSave,
        handleDelete,
    };
}
