import { useEffect, useState, useRef } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
export default function useServiceManager() {
    const { showToast } = useToast();
    const [services, setServices] = useState([]),
        [loading, setLoading] = useState(true),
        [busy, setBusy] = useState(false),
        [error, setError] = useState(''),
        [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false),
        [editData, setEditData] = useState(null),
        [serviceName, setServiceName] = useState(''),
        [confirmOpen, setConfirmOpen] = useState(false),
        [deleteId, setDeleteId] = useState(null),
        [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(0),
        [icon, setIcon] = useState(null),
        [preview, setPreview] = useState('');
    const request = useRef(null),
        lock = useRef(false);
    const loadData = async (pageIndex = 0) => {
        request.current?.abort();
        const c = new AbortController();
        request.current = c;
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/service/', { params: { pageNo: pageIndex + 1 }, signal: c.signal });
            if (c.signal.aborted) return;
            const json = res.data;
            setServices(Array.isArray(json?.data) ? json.data : []);
            setTotalPages(Math.max(0, Number(json?.total_page) || 0));
            setPage(pageIndex);
        } catch (e) {
            if (c.signal.aborted || e.code === 'ERR_CANCELED') return;
            const msg = e.response?.data?.message || 'Không thể tải dữ liệu dịch vụ!';
            setError(msg);
            setServices([]);
            showToast(msg, 'error');
        } finally {
            if (!c.signal.aborted) setLoading(false);
        }
    };
    useEffect(() => {
        loadData();
        return () => request.current?.abort();
    }, []);
    useEffect(
        () => () => {
            if (preview.startsWith('blob:')) URL.revokeObjectURL(preview);
        },
        [preview],
    );
    const openAdd = () => {
        setEditData(null);
        setServiceName('');
        setIcon(null);
        setPreview('');
        setModalOpen(true);
    };
    const openEdit = (item) => {
        setEditData(item);
        setServiceName(item.nameService || '');
        setIcon(null);
        setPreview(item.icon ? (item.icon.startsWith('data:') ? item.icon : `data:image/png;base64,${item.icon}`) : '');
        setModalOpen(true);
    };
    const handleSelectImage = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Vui lòng chọn tệp hình ảnh!', 'error');
            e.target.value = '';
            return;
        }
        setIcon(file);
        setPreview(URL.createObjectURL(file));
    };
    const saveModal = async () => {
        if (lock.current || loading) return;
        if (!serviceName.trim()) {
            showToast('Tên dịch vụ không được để trống!', 'error');
            return;
        }
        const formData = new FormData();
        if (editData) formData.append('id_service', editData.id_service);
        formData.append('name_service', serviceName.trim());
        if (icon) formData.append('icon', icon);
        lock.current = true;
        setBusy(true);
        try {
            if (editData) await apiClient.put('/admin/service/', formData);
            else await apiClient.post('/admin/service/', formData);
            showToast(editData ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
            setModalOpen(false);
            setIcon(null);
            setPreview('');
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
    const deleteService = async () => {
        if (lock.current || loading || deleteId == null) return;
        lock.current = true;
        setBusy(true);
        try {
            await apiClient.delete(`/admin/service/id=${encodeURIComponent(deleteId)}`);
            showToast('Xóa dịch vụ thành công!', 'success');
            setConfirmOpen(false);
            setDeleteId(null);
            await loadData(services.length === 1 && page > 0 ? page - 1 : page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Xóa thất bại!', 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const filtered = services.filter((s) =>
        [s.nameService, s.id_service].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
    return {
        services,
        filtered,
        search,
        setSearch,
        loading,
        busy,
        error,
        modalOpen,
        setModalOpen,
        editData,
        serviceName,
        setServiceName,
        confirmOpen,
        setConfirmOpen,
        page,
        totalPages,
        preview,
        loadData,
        openAdd,
        openEdit,
        handleSelectImage,
        saveModal,
        openDeleteConfirm,
        deleteService,
        deleteTarget: services.find((s) => s.id_service === deleteId),
    };
}
