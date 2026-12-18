import { useState, useEffect, useCallback } from 'react';
import { STATUS, getStatus, request } from './customerUtils.js';
export default function useStaffCustomer() {
    const [customers, setCustomers] = useState([]);
    const statuses = Object.keys(STATUS);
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
    const closeDetail = useCallback(() => setSelected(null), []);
    const openDetail = (c) => {
        setDetail(c);
        setDetailError('');
        setLoadingDetail(true);
        setSelected(c);
    };
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        setCustomers([]);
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
                if (!controller.signal.aborted) setError(e.message || 'Không thể tải khách hàng');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [currentPage, refresh]);
    useEffect(() => {
        if (!selected) return;
        const controller = new AbortController();
        setDetail(selected);
        setDetailError('');
        setLoadingDetail(true);
        request(`/admin/customer/id=${encodeURIComponent(selected.id_user)}`, controller.signal)
            .then((json) => {
                if (!controller.signal.aborted) setDetail({ ...selected, ...json.data });
            })
            .catch((e) => {
                if (!controller.signal.aborted) setDetailError(e.message || 'Không thể tải chi tiết');
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoadingDetail(false);
            });
        return () => controller.abort();
    }, [selected]);
    const q = query.trim().toLowerCase();
    const filtered = customers.filter(
        (c) =>
            [c.id_user, c.full_name, c.email, c.phone_number].some((v) =>
                String(v ?? '')
                    .toLowerCase()
                    .includes(q),
            ) &&
            (statusFilter === 'ALL' || getStatus(c) === statusFilter),
    );
    return {
        customers,
        statuses,
        query,
        setQuery,
        statusFilter,
        setStatusFilter,
        currentPage,
        setCurrentPage,
        totalPages,
        loading,
        error,
        setRefresh,
        selected,
        detail,
        loadingDetail,
        detailError,
        closeDetail,
        filtered,
        openDetail,
    };
}
