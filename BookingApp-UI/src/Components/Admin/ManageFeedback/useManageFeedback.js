import { useState, useEffect, useContext, useRef, useCallback } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
import { UserContext } from '../../../Context/UserContext';
import { hasReply } from './feedbackUtils';
export default function useManageFeedback() {
    const { user } = useContext(UserContext);
    const { showToast } = useToast();
    const toast = useRef(showToast);
    toast.current = showToast;
    const sendingRef = useRef(false),
        detailSeq = useRef(0);
    const [sending, setSending] = useState(false),
        [requests, setRequests] = useState([]),
        [selected, setSelected] = useState(null),
        [reply, setReply] = useState(''),
        [loadingDetail, setLoadingDetail] = useState(false),
        [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(1),
        [loading, setLoading] = useState(false),
        [revision, setRevision] = useState(0);
    const reload = () => setRevision((v) => v + 1);
    const loadData = useCallback(async (pageIndex, signal) => {
        setLoading(true);
        try {
            const res = await apiClient.get('/admin/feedback/', { params: { pageNo: pageIndex + 1 }, signal });
            if (signal?.aborted) return;
            const json = res.data;
            setRequests(Array.isArray(json?.data) ? json.data : []);
            setTotalPages(Math.max(1, Number(json?.total_page) || 1));
            setPage(Math.max(0, (Number(json?.current_page) || pageIndex + 1) - 1));
        } catch (error) {
            if (signal?.aborted || error.code === 'ERR_CANCELED') return;
            setRequests([]);
            toast.current(error.response?.data?.message || error.message || 'Không thể tải feedback', 'error');
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, []);
    useEffect(() => {
        const controller = new AbortController();
        loadData(page, controller.signal);
        return () => controller.abort();
    }, [page, revision, loadData]);
    const openDetail = async (id_feedback) => {
        const seq = ++detailSeq.current;
        setSelected(null);
        setReply('');
        setLoadingDetail(true);
        try {
            const res = await apiClient.get(`/admin/feedback/id=${encodeURIComponent(id_feedback)}`);
            if (seq !== detailSeq.current) return;
            if (!res.data?.data) throw new Error(res.data?.message || 'Không thể tải feedback');
            setSelected(res.data.data);
        } catch (error) {
            if (seq === detailSeq.current)
                toast.current(error.response?.data?.message || error.message || 'Không thể tải chi tiết', 'error');
        } finally {
            if (seq === detailSeq.current) setLoadingDetail(false);
        }
    };
    const getUserId = () => {
        let stored = null;
        try {
            stored = JSON.parse(localStorage.getItem('user') || 'null');
        } catch {}
        return user?.id_user || user?.idUser || stored?.id_user || stored?.idUser;
    };
    const handleReply = async () => {
        if (!selected || sendingRef.current || !reply.trim()) return;
        if (hasReply(selected)) {
            toast.current('Feedback đã được phản hồi.', 'error');
            return;
        }
        const staffId = getUserId();
        if (!staffId) {
            toast.current('Không tìm thấy ID người dùng. Vui lòng đăng nhập lại.', 'error');
            return;
        }
        const feedbackId = selected.id_feedback;
        sendingRef.current = true;
        setSending(true);
        try {
            const res = await apiClient.post('/admin/feedback/reply/', {
                body: reply.trim(),
                id_feedback: String(feedbackId),
                staffId,
            });
            setReply('');
            setSelected(null);
            toast.current(res.data?.message || 'Gửi phản hồi thành công!', 'success');
            reload();
        } catch (error) {
            if (error.response?.status === 409) {
                await openDetail(feedbackId);
                reload();
            }
            toast.current(error.response?.data?.message || error.message || 'Gửi phản hồi thất bại', 'error');
        } finally {
            sendingRef.current = false;
            setSending(false);
        }
    };
    return {
        requests,
        selected,
        setSelected,
        reply,
        setReply,
        loadingDetail,
        page,
        setPage,
        totalPages,
        loading,
        sending,
        openDetail,
        handleReply,
        reload,
    };
}
