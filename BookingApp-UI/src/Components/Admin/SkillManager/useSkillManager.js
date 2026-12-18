import { useEffect, useState, useRef } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
export default function useSkillManager() {
    const { showToast } = useToast();
    const [skills, setSkills] = useState([]),
        [loading, setLoading] = useState(true),
        [busy, setBusy] = useState(false),
        [error, setError] = useState(''),
        [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false),
        [editData, setEditData] = useState(null),
        [skillName, setSkillName] = useState(''),
        [confirmOpen, setConfirmOpen] = useState(false),
        [deleteId, setDeleteId] = useState(null),
        [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(0);
    const request = useRef(null),
        lock = useRef(false);
    const loadData = async (pageIndex = 0) => {
        request.current?.abort();
        const c = new AbortController();
        request.current = c;
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/skill/', { params: { pageNo: pageIndex + 1 }, signal: c.signal });
            if (c.signal.aborted) return;
            const json = res.data;
            setSkills(Array.isArray(json?.data) ? json.data : []);
            setTotalPages(Math.max(0, Number(json?.total_page) || 0));
            setPage(pageIndex);
        } catch (e) {
            if (c.signal.aborted || e.code === 'ERR_CANCELED') return;
            const msg = e.response?.data?.message || 'Không thể tải dữ liệu kỹ năng!';
            setError(msg);
            setSkills([]);
            showToast(msg, 'error');
        } finally {
            if (!c.signal.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        loadData();
        return () => request.current?.abort();
    }, []);
    const openAdd = () => {
        setEditData(null);
        setSkillName('');
        setModalOpen(true);
    };
    const openEdit = (item) => {
        setEditData(item);
        setSkillName(item.skill_name || '');
        setModalOpen(true);
    };
    const saveModal = async () => {
        if (lock.current || loading) return;
        if (!skillName.trim()) {
            showToast('Tên kỹ năng không được để trống!', 'error');
            return;
        }
        const payload = { id_skill: editData?.id_skill, skill_name: skillName.trim() };
        lock.current = true;
        setBusy(true);
        try {
            if (editData) await apiClient.put('/admin/skill/', payload);
            else await apiClient.post('/admin/skill/', payload);
            showToast(editData ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
            setModalOpen(false);
            await loadData(page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Lưu thất bại!', 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const openDeleteConfirm = (id) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const deleteSkill = async () => {
        if (lock.current || loading || deleteId == null) return;
        lock.current = true;
        setBusy(true);
        try {
            await apiClient.delete(`/admin/skill/id-skill=${encodeURIComponent(deleteId)}`);
            showToast('Xóa kỹ năng thành công!', 'success');
            setConfirmOpen(false);
            setDeleteId(null);
            await loadData(skills.length === 1 && page > 0 ? page - 1 : page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Xóa thất bại!', 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const filtered = skills.filter((s) =>
        [s.skill_name, s.id_skill].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
    return {
        skills,
        filtered,
        search,
        setSearch,
        loading,
        busy,
        error,
        modalOpen,
        setModalOpen,
        editData,
        skillName,
        setSkillName,
        confirmOpen,
        setConfirmOpen,
        page,
        totalPages,
        loadData,
        openAdd,
        openEdit,
        saveModal,
        openDeleteConfirm,
        deleteSkill,
        deleteTarget: skills.find((s) => s.id_skill === deleteId),
    };
}
