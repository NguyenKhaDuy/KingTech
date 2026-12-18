import { useCallback, useEffect, useRef, useState } from 'react';
import apiClient from '../../../utils/apiClient';
import { getDebtStatus } from './debtUtils';
import { useToast } from '../../../Context/ToastContext';

export default function useManageDebt() {
    const { showToast } = useToast();
    const [rows, setRows] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [detail, setDetail] = useState(null);
    const [target, setTarget] = useState(null);
    const [sending, setSending] = useState(false);
    const lock = useRef(false);
    const [revision, setRevision] = useState(0);
    const reload = useCallback(() => setRevision((v) => v + 1), []);
    useEffect(() => {
        const controller = new AbortController();
        let alive = true;
        setLoading(true);
        setError('');
        setRows([]);
        (async () => {
            try {
                const { data } = await apiClient.get('/admin/debt', {
                    params: { pageNo: page },
                    signal: controller.signal,
                });
                if (!alive) return;
                if (!Array.isArray(data?.data)) throw new Error(data?.message || 'Dữ liệu không hợp lệ');
                const total = Math.max(1, Number(data.total_page) || 1);
                setTotalPages(total);
                if (page > total) {
                    setPage(total);
                    return;
                }
                setRows(data.data);
            } catch (e) {
                if (alive) setError(e.response?.data?.message || e.message || 'Không tải được công nợ');
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
            controller.abort();
        };
    }, [page, revision]);
    const send = async () => {
        if (!target || lock.current) return;
        const id = target.id_technician ?? target.id_user;
        if (!id) {
            showToast('Không tìm thấy mã kỹ thuật viên', 'error');
            return;
        }
        lock.current = true;
        setSending(true);
        try {
            const { data } = await apiClient.post(`/admin/sendNotification/debt/id=${encodeURIComponent(id)}`);
            if (
                data?.httpStatus != null &&
                !['OK', '200', 'CREATED', '201', 'NO_CONTENT', '204'].includes(String(data.httpStatus).toUpperCase())
            )
                throw new Error(data.message || 'Gửi thông báo thất bại');
            showToast('Đã gửi thông báo công nợ thành công!', 'success');
            setTarget(null);
        } catch (e) {
            showToast(e.response?.data?.message || e.message || 'Gửi thông báo thất bại', 'error');
        } finally {
            lock.current = false;
            setSending(false);
        }
    };
    const keyword = search.trim().toLocaleLowerCase('vi');
    const filtered = rows.filter(
        (r) =>
            (statusFilter === 'ALL' || getDebtStatus(r) === statusFilter) &&
            [r.id_user, r.id_technician, r.full_name, r.email, r.phone_number, r.address].some((v) =>
                String(v ?? '')
                    .toLocaleLowerCase('vi')
                    .includes(keyword),
            ),
    );
    return {
        rows,
        filtered,
        page,
        setPage,
        totalPages,
        loading,
        error,
        search,
        setSearch,
        statusFilter,
        setStatusFilter,
        detail,
        setDetail,
        target,
        setTarget,
        sending,
        send,
        reload,
    };
}
