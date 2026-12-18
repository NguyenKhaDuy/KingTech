import { useEffect, useRef, useState } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';

export default function useRoleManager() {
    const { showToast } = useToast();
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [modalOpen, setModalOpen] = useState(false);
    const [editData, setEditData] = useState(null);
    const [roleName, setRoleName] = useState('');
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const task = useRef(null);
    const lock = useRef(false);
    const message = (e, fallback) => e.response?.data?.message || fallback;
    const loadData = async (index = 0) => {
        task.current?.abort();
        const controller = new AbortController();
        task.current = controller;
        setLoading(true);
        setError('');
        try {
            const { data } = await apiClient.get('/admin/role/', {
                params: { pageNo: index + 1 },
                signal: controller.signal,
            });
            if (controller.signal.aborted) return;
            const pages = Math.max(0, Number(data?.total_page) || 0);
            if (index >= Math.max(1, pages)) return await loadData(Math.max(0, pages - 1));
            setRoles(Array.isArray(data?.data) ? data.data : []);
            setTotalPages(pages);
            setPage(index);
        } catch (e) {
            if (!controller.signal.aborted && e.code !== 'ERR_CANCELED') {
                setError(message(e, 'Không thể tải danh sách vai trò.'));
                setRoles([]);
            }
        } finally {
            if (!controller.signal.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        loadData();
        return () => task.current?.abort();
    }, []);
    const openAdd = () => {
        setEditData(null);
        setRoleName('');
        setModalOpen(true);
    };
    const openEdit = (item) => {
        setEditData(item);
        setRoleName(item.role_name || '');
        setModalOpen(true);
    };
    const openDeleteConfirm = (id) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const saveModal = async () => {
        if (lock.current || loading) return;
        if (!roleName.trim()) return showToast('Tên vai trò không được để trống!', 'error');
        lock.current = true;
        setBusy(true);
        try {
            const payload = { id_role: editData?.id_role, role_name: roleName.trim() };
            if (editData) await apiClient.put('/admin/role/', payload);
            else await apiClient.post('/admin/role/', payload);
            showToast(editData ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
            setModalOpen(false);
            await loadData(page);
        } catch (e) {
            showToast(message(e, 'Lưu thất bại!'), 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const deleteRole = async () => {
        if (lock.current || loading || deleteId == null) return;
        lock.current = true;
        setBusy(true);
        try {
            await apiClient.delete(`/admin/role/id-role=${encodeURIComponent(deleteId)}`);
            showToast('Xóa vai trò thành công!', 'success');
            setConfirmOpen(false);
            setDeleteId(null);
            await loadData(roles.length === 1 && page > 0 ? page - 1 : page);
        } catch (e) {
            showToast(message(e, 'Xóa thất bại!'), 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const filtered = roles.filter((r) =>
        [r.id_role, r.role_name].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
    return {
        roles,
        filtered,
        loading,
        busy,
        error,
        search,
        setSearch,
        page,
        totalPages,
        modalOpen,
        setModalOpen,
        editData,
        roleName,
        setRoleName,
        confirmOpen,
        setConfirmOpen,
        deleteTarget: roles.find((r) => r.id_role === deleteId),
        loadData,
        openAdd,
        openEdit,
        openDeleteConfirm,
        saveModal,
        deleteRole,
    };
}
