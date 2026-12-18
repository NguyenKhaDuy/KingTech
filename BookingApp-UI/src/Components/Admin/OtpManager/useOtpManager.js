import { useEffect, useState, useRef } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext.jsx';
export default function useOtpManager() {
    const { showToast } = useToast();
    const [list, setList] = useState([]),
        [loading, setLoading] = useState(true),
        [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(0),
        [selectedKeys, setSelectedKeys] = useState([]),
        [confirmDelete, setConfirmDelete] = useState(false),
        [search, setSearch] = useState(''),
        [statusFilter, setStatusFilter] = useState(''),
        [error, setError] = useState(''),
        [revision, setRevision] = useState(0),
        [deleting, setDeleting] = useState(false);
    const lock = useRef(false),
        toast = useRef(showToast);
    toast.current = showToast;
    const validId = (id) =>
        (typeof id === 'string' && id.trim() !== '') || (typeof id === 'number' && Number.isSafeInteger(id));
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        setList([]);
        setSelectedKeys([]);
        (async () => {
            try {
                const res = await apiClient.get('/admin/otp-verification/', {
                    params: { pageNo: page + 1 },
                    signal: controller.signal,
                });
                if (controller.signal.aborted) return;
                const rows = (Array.isArray(res.data?.data) ? res.data.data : []).map((item, index) => ({
                    ...item,
                    rowKey: `${page}:${index}`,
                    otpId: item.id_otp,
                }));
                const counts = new Map();
                rows.forEach(({ otpId }) => {
                    if (validId(otpId)) {
                        const k = String(otpId).trim();
                        counts.set(k, (counts.get(k) || 0) + 1);
                    }
                });
                const total = Math.max(0, Number(res.data?.total_page) || 0);
                setTotalPages(total);
                if (page > Math.max(0, total - 1)) {
                    setPage(Math.max(0, total - 1));
                    return;
                }
                setList(
                    rows.map((item) => ({
                        ...item,
                        canDelete: validId(item.otpId) && counts.get(String(item.otpId).trim()) === 1,
                    })),
                );
            } catch (e) {
                if (controller.signal.aborted) return;
                const msg = e.response?.data?.message || 'Lỗi tải dữ liệu OTP';
                setError(msg);
                toast.current(msg, 'error');
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();
        return () => controller.abort();
    }, [page, revision]);
    const filtered = list.filter(
        (item) =>
            (!statusFilter || item.status === statusFilter) &&
            [item.userDTO?.full_name, item.userDTO?.email, item.userDTO?.phone_number, item.otpId].some((v) =>
                String(v ?? '')
                    .toLowerCase()
                    .includes(search.trim().toLowerCase()),
            ),
    );
    const selectedRows = list.filter((item) => selectedKeys.includes(item.rowKey));
    const selectedIds = selectedRows.map((item) => item.otpId);
    const canDelete = selectedIds.length > 0 && selectedRows.every((item) => item.canDelete);
    const clearSelection = () => setSelectedKeys([]);
    const toggleSelectOne = (key) => {
        if (loading || deleting || !list.some((x) => x.rowKey === key && x.canDelete)) return;
        setSelectedKeys((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
    };
    const toggleSelectAll = () => {
        if (loading || deleting) return;
        const keys = filtered.filter((x) => x.canDelete).map((x) => x.rowKey);
        setSelectedKeys((prev) =>
            keys.every((k) => prev.includes(k))
                ? prev.filter((k) => !keys.includes(k))
                : [...new Set([...prev, ...keys])],
        );
    };
    const refresh = () => {
        if (!deleting) {
            setLoading(true);
            clearSelection();
            setRevision((v) => v + 1);
        }
    };
    const confirmDeleteAction = async () => {
        if (loading || lock.current || !canDelete) return;
        lock.current = true;
        setDeleting(true);
        try {
            await apiClient.delete('/admin/otp-verification/', { data: { id: selectedIds } });
            setConfirmDelete(false);
            clearSelection();
            toast.current('Xóa thành công', 'success');
            setLoading(true);
            if (selectedIds.length === list.length && page > 0) setPage((p) => p - 1);
            else setRevision((v) => v + 1);
        } catch (e) {
            toast.current(e.response?.data?.message || 'Xóa không thành công', 'error');
        } finally {
            lock.current = false;
            setDeleting(false);
        }
    };
    return {
        list,
        filtered,
        loading,
        deleting,
        error,
        page,
        setPage,
        totalPages,
        selectedIds,
        selectedKeys,
        canDelete,
        clearSelection,
        confirmDelete,
        setConfirmDelete,
        toggleSelectOne,
        toggleSelectAll,
        confirmDeleteAction,
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        refresh,
    };
}
