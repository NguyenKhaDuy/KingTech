import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../../../Context/ToastContext.jsx';
import getCookie from '../../../../utils/getToken';
import { STATUS, getStatus, request } from './customerUtils.js';
import apiClient from '../../../../utils/apiClient.js';

export default function useAdminCustomer() {
    const token = getCookie('token');
    const { showToast } = useToast();
    const [customers, setCustomers] = useState([]);
    const [statuses, setStatuses] = useState(Object.keys(STATUS));
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [refresh, setRefresh] = useState(0);
    const [selected, setSelected] = useState(null);
    const [detail, setDetail] = useState(null);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const [detailError, setDetailError] = useState('');
    const [statusTarget, setStatusTarget] = useState(null);
    const [newStatus, setNewStatus] = useState('');
    const [savingStatus, setSavingStatus] = useState(false);
    const openStatus = (customer) => {
        setStatusTarget(customer);
        setNewStatus(getStatus(customer) || '');
    };
    const updateStatus = async () => {
        if (
            !statusTarget?.id_user ||
            !statuses.includes(newStatus) ||
            savingStatus ||
            newStatus === getStatus(statusTarget)
        )
            return;
        setSavingStatus(true);
        try {
            const res = await apiClient.put('/admin/status/account', {
                idUser: statusTarget.id_user,
                statusAccount: newStatus,
            });
            const json = res.data;
            const id = statusTarget.id_user;
            setCustomers((prev) => prev.map((c) => (c.id_user === id ? { ...c, statusAccount: newStatus } : c)));
            setDetail((prev) => (prev?.id_user === id ? { ...prev, statusAccount: newStatus } : prev));
            setStatusTarget(null);
            showToast(json?.message || 'Cập nhật trạng thái tài khoản thành công.', 'success');
            setRefresh((v) => v + 1);
        } catch (e) {
            showToast(e.response?.data?.message || e.message || 'Không thể cập nhật trạng thái tài khoản.', 'error');
        } finally {
            setSavingStatus(false);
        }
    };
    const closeDetail = useCallback(() => setSelected(null), []);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        request(`/admin/customers/?pageNo=${currentPage}`, controller.signal)
            .then((json) => {
                if (controller.signal.aborted) return;

                const pages = Math.max(0, Number(json.total_page) || 0);

                setTotalPages(pages);

                if (currentPage > Math.max(1, pages)) {
                    setCurrentPage(Math.max(1, pages));
                    return;
                }

                setCustomers(Array.isArray(json.data) ? json.data : []);
            })
            .catch((e) => {
                if (!controller.signal.aborted) {
                    setError(e.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });
        return () => controller.abort();
    }, [currentPage, token, refresh]);

    useEffect(() => {
        const controller = new AbortController();

        request('/admin/status/account', controller.signal)
            .then((data) => {
                if (!controller.signal.aborted && Array.isArray(data)) {
                    const valid = data.filter((s) => Object.prototype.hasOwnProperty.call(STATUS, s));

                    if (valid.length) setStatuses(valid);
                }
            })
            .catch(() => {}); // Enum local fallback

        return () => controller.abort();
    }, [refresh]);

    useEffect(() => {
        if (!selected) return;

        const controller = new AbortController();

        setDetail(selected);
        setDetailError('');
        setLoadingDetail(true);

        request(`/admin/customer/id=${encodeURIComponent(selected.id_user)}`, controller.signal)
            .then((json) => {
                if (!controller.signal.aborted) {
                    setDetail({ ...selected, ...json.data });
                }
            })
            .catch((e) => {
                if (!controller.signal.aborted) {
                    setDetailError(e.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoadingDetail(false);
                }
            });

        return () => controller.abort();
    }, [selected]);

    const filtered = customers.filter((c) => {
        const q = query.trim().toLowerCase();
        return (
            [c.id_user, c.full_name, c.email, c.phone_number].some((v) =>
                String(v ?? '')
                    .toLowerCase()
                    .includes(q),
            ) &&
            (statusFilter === 'ALL' || getStatus(c) === statusFilter)
        );
    });
    const openDetail = (c) => {
        setDetail(c);
        setDetailError('');
        setLoadingDetail(true);
        setSelected(c);
    };
    return {
        customers,
        totalPages,
        query,
        setQuery,
        statusFilter,
        setStatusFilter,
        statuses,
        loading,
        setRefresh,
        error,
        filtered,
        openDetail,
        openStatus,
        currentPage,
        setCurrentPage,
        statusTarget,
        savingStatus,
        setStatusTarget,
        newStatus,
        setNewStatus,
        updateStatus,
        selected,
        detail,
        loadingDetail,
        detailError,
        closeDetail,
    };
}
