import { useState, useEffect, useCallback, useRef } from 'react';
import { Users, UserCheck, UserX, Lock } from 'lucide-react';
import { useToast } from '../../../Context/ToastContext.jsx';
import apiClient from '../../../utils/apiClient';
import { accountOf } from './technicianUtils';
export default function useStaffTechnicians() {
    const { showToast } = useToast();
    const [staffId, setStaffId] = useState(''),
        [query, setQuery] = useState(''),
        [statusFilter, setStatusFilter] = useState('ALL'),
        [technicians, setTechnicians] = useState([]),
        [currentPage, setCurrentPage] = useState(1),
        [totalPages, setTotalPages] = useState(1),
        [loadingList, setLoadingList] = useState(true),
        [busy, setBusy] = useState(false),
        [error, setError] = useState(''),
        [showDetail, setShowDetail] = useState(false),
        [detailData, setDetailData] = useState(null),
        [loadingDetail, setLoadingDetail] = useState(false),
        [detailError, setDetailError] = useState(''),
        [showAddModal, setShowAddModal] = useState(false);
    const listTask = useRef(null),
        detailTask = useRef(null),
        lock = useRef(false);
    const loading = loadingList || busy;
    const fetchTechnicians = useCallback(async (page = 1) => {
        listTask.current?.abort();
        const task = new AbortController();
        listTask.current = task;
        setLoadingList(true);
        setError('');
        try {
            const res = await apiClient.get(`/all/technician/?pageNo=${page}`, { signal: task.signal });
            if (task.signal.aborted) return;
            const pages = Math.max(1, Number(res.data?.total_page) || 1);
            setTotalPages(pages);
            if (page > pages) {
                setCurrentPage(pages);
                return;
            }
            setTechnicians(Array.isArray(res.data?.data) ? res.data.data : []);
        } catch (e) {
            if (!task.signal.aborted) {
                setError(e.response?.data?.message || 'Không tải được danh sách kỹ thuật viên');
                setTechnicians([]);
            }
        } finally {
            if (!task.signal.aborted) setLoadingList(false);
        }
    }, []);
    useEffect(() => {
        fetchTechnicians(currentPage);
        return () => listTask.current?.abort();
    }, [currentPage, fetchTechnicians]);
    useEffect(() => {
        if (!showDetail) detailTask.current?.abort();
    }, [showDetail]);
    useEffect(() => () => detailTask.current?.abort(), []);
    const openDetail = async (item) => {
        detailTask.current?.abort();
        const task = new AbortController();
        detailTask.current = task;
        setShowDetail(true);
        setDetailData(null);
        setDetailError('');
        setLoadingDetail(true);
        try {
            const res = await apiClient.get(`/detail-technician/id=${encodeURIComponent(item.id_user)}`, {
                signal: task.signal,
            });
            if (!res.data?.data) throw new Error('API không trả về dữ liệu chi tiết');
            if (!task.signal.aborted) setDetailData({ ...item, ...res.data.data });
        } catch (e) {
            if (!task.signal.aborted)
                setDetailError(e.response?.data?.message || e.message || 'Không tải được chi tiết');
        } finally {
            if (!task.signal.aborted) setLoadingDetail(false);
        }
    };
    const updateLevel = async () => {
        if (lock.current || loading) return;
        lock.current = true;
        setBusy(true);
        try {
            const res = await apiClient.put('/admin/level', {});
            showToast(res.data?.message || 'Cập nhật cấp độ thành công', 'success');
            await fetchTechnicians(currentPage);
        } catch (e) {
            showToast(e.response?.data?.message || 'Không cập nhật được cấp độ', 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const openAdd = () => {
        try {
            const u = JSON.parse(localStorage.getItem('user') || 'null');
            const id = String(u?.id_user || u?.idUser || '').trim();
            if (!id) throw new Error();
            setStaffId(id);
            setShowAddModal(true);
        } catch {
            showToast('Không tìm thấy ID người đăng nhập. Vui lòng đăng nhập lại.', 'error');
        }
    };
    const filtered = technicians.filter(
        (t) =>
            [t.id_user, t.full_name, t.email, t.phone_number, t.staffName, t.staffId].some((v) =>
                String(v ?? '')
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
            ) &&
            (statusFilter === 'ALL' || accountOf(t) === statusFilter),
    );
    const stats = [
        ['Kỹ thuật viên trên trang', technicians.length, Users, 'bg-blue-50 text-blue-600'],
        [
            'Đang hoạt động',
            technicians.filter((t) => accountOf(t) === 'ACTIVE').length,
            UserCheck,
            'bg-emerald-50 text-emerald-600',
        ],
        [
            'Không hoạt động',
            technicians.filter((t) => accountOf(t) === 'INACTIVE').length,
            UserX,
            'bg-slate-100 text-slate-600',
        ],
        [
            'Khóa / Tạm dừng',
            technicians.filter((t) => ['LOCKED', 'SUSPENDED'].includes(accountOf(t))).length,
            Lock,
            'bg-red-50 text-red-600',
        ],
    ];
    const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
        .filter((p) => p >= 1 && p <= totalPages)
        .sort((a, b) => a - b);
    return {
        staffId,
        query,
        setQuery,
        statusFilter,
        setStatusFilter,
        currentPage,
        setCurrentPage,
        totalPages,
        loading,
        error,
        showDetail,
        setShowDetail,
        detailData,
        loadingDetail,
        detailError,
        showAddModal,
        setShowAddModal,
        fetchTechnicians,
        openDetail,
        updateLevel,
        filtered,
        stats,
        pages,
        openAdd,
    };
}
