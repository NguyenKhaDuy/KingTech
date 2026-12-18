import { useEffect, useState } from 'react';
import apiClient from '../../../utils/apiClient';
export default function useManageRequest() {
    const [requests, setRequests] = useState([]),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(''),
        [revision, setRevision] = useState(0);
    const [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(0),
        [search, setSearch] = useState(''),
        [statusFilter, setStatusFilter] = useState('');
    const [open, setOpen] = useState(false),
        [detail, setDetail] = useState(null),
        [preview, setPreview] = useState(null);
    const reload = () => setRevision((v) => v + 1);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError('');
        setRequests([]);
        (async () => {
            try {
                const res = await apiClient.get('/admin/request/', {
                    params: { pageNo: page + 1 },
                    signal: controller.signal,
                });
                if (controller.signal.aborted) return;
                const json = res.data;
                const pages = Math.max(0, Number(json?.total_page) || 0);
                setTotalPages(pages);
                if (page >= Math.max(1, pages)) {
                    setPage(Math.max(0, pages - 1));
                    return;
                }
                setRequests(Array.isArray(json?.data) ? json.data : []);
            } catch (e) {
                if (!controller.signal.aborted) {
                    setError(e.response?.data?.message || e.message || 'Không thể tải yêu cầu');
                    setRequests([]);
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();
        return () => controller.abort();
    }, [page, revision]);
    const keyword = search.trim().toLowerCase();
    const filteredRequests = requests.filter(
        (r) =>
            (!statusFilter || r.status_code === statusFilter) &&
            [
                r.id_request,
                r.customer?.full_name,
                r.customer?.phone_number,
                r.name_service,
                r.technicicanDTO?.full_name,
            ].some((v) =>
                String(v ?? '')
                    .toLowerCase()
                    .includes(keyword),
            ),
    );
    return {
        requests,
        loading,
        error,
        reload,
        page,
        setPage,
        totalPages,
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        open,
        setOpen,
        detail,
        setDetail,
        preview,
        setPreview,
        filteredRequests,
    };
}
