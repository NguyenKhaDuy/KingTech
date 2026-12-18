import { useEffect, useState, useRef } from 'react';
import apiClient from '../../../utils/apiClient';
import { useToast } from '../../../Context/ToastContext';
export default function usePaymentMethodManager() {
    const { showToast } = useToast();
    const [methods, setMethods] = useState([]),
        [loading, setLoading] = useState(false),
        [error, setError] = useState('');
    const [page, setPage] = useState(0),
        [totalPages, setTotalPages] = useState(0),
        [search, setSearch] = useState('');
    const [modalOpen, setModalOpen] = useState(false),
        [editData, setEditData] = useState(null);
    const [name, setName] = useState(''),
        [code, setCode] = useState(''),
        [iconFile, setIconFile] = useState(null),
        [preview, setPreview] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false),
        [deleteId, setDeleteId] = useState(null);
    const busy = useRef(false),
        request = useRef(0),
        readerRef = useRef(null);
    const loadData = async (pageIndex = 0, signal) => {
        const seq = ++request.current;
        setLoading(true);
        setError('');
        try {
            const res = await apiClient.get('/admin/paymentmethod/', { params: { pageNo: pageIndex + 1 }, signal });
            if (signal?.aborted || seq !== request.current) return;
            setMethods(Array.isArray(res.data?.data) ? res.data.data : []);
            setTotalPages(Math.max(0, Number(res.data?.total_page) || 0));
            setPage(pageIndex);
        } catch (e) {
            if (signal?.aborted || seq !== request.current || e.code === 'ERR_CANCELED') return;
            setError(e.response?.data?.message || 'Không thể tải phương thức thanh toán');
            setMethods([]);
        } finally {
            if (!signal?.aborted && seq === request.current) setLoading(false);
        }
    };
    useEffect(() => {
        const c = new AbortController();
        loadData(0, c.signal);
        return () => {
            c.abort();
            request.current++;
            readerRef.current?.abort();
        };
    }, []);
    const resetReader = () => {
        if (readerRef.current?.readyState === 1) readerRef.current.abort();
    };
    const openAdd = () => {
        resetReader();
        setEditData(null);
        setName('');
        setCode('');
        setIconFile(null);
        setPreview(null);
        setModalOpen(true);
    };
    const openEdit = (item) => {
        resetReader();
        setEditData(item);
        setName(item.name_method || '');
        setCode(item.code || '');
        setIconFile(null);
        setPreview(
            item.iconBase64
                ? item.iconBase64.startsWith('data:')
                    ? item.iconBase64
                    : `data:image/png;base64,${item.iconBase64}`
                : null,
        );
        setModalOpen(true);
    };
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Vui lòng chọn hình ảnh', 'error');
            return;
        }
        resetReader();
        const reader = new FileReader();
        readerRef.current = reader;
        reader.onload = () => {
            setIconFile(file);
            setPreview(reader.result);
        };
        reader.onerror = () => showToast('Không thể đọc ảnh', 'error');
        reader.readAsDataURL(file);
    };
    const saveModal = async () => {
        if (loading || busy.current || readerRef.current?.readyState === 1) return;
        if (!name.trim()) {
            showToast('Tên phương thức không được để trống!', 'error');
            return;
        }
        const formData = new FormData();
        if (editData) formData.append('id_method', editData.id_method);
        formData.append('name_method', name.trim());
        formData.append('code', code);
        if (iconFile) formData.append('iconBase64', iconFile);
        busy.current = true;
        setLoading(true);
        try {
            await apiClient[editData ? 'put' : 'post']('/admin/payment/', formData);
            showToast(editData ? 'Cập nhật thành công!' : 'Thêm mới thành công!', 'success');
            setModalOpen(false);
            await loadData(page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Lưu thất bại!', 'error');
        } finally {
            busy.current = false;
            setLoading(false);
        }
    };
    const openDeleteConfirm = (id) => {
        setDeleteId(id);
        setConfirmOpen(true);
    };
    const deletePayment = async () => {
        if (loading || busy.current || deleteId == null) return;
        busy.current = true;
        setLoading(true);
        try {
            await apiClient.delete(`/admin/payment/id-payment=${encodeURIComponent(deleteId)}`);
            showToast('Xóa thành công!', 'success');
            setConfirmOpen(false);
            setDeleteId(null);
            await loadData(methods.length === 1 && page > 0 ? page - 1 : page);
        } catch (e) {
            showToast(e.response?.data?.message || 'Xóa thất bại!', 'error');
        } finally {
            busy.current = false;
            setLoading(false);
        }
    };
    const filtered = methods.filter((x) =>
        [x.id_method, x.name_method, x.code].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
    return {
        methods,
        filtered,
        search,
        setSearch,
        loading,
        error,
        modalOpen,
        setModalOpen,
        editData,
        page,
        totalPages,
        name,
        setName,
        code,
        setCode,
        preview,
        confirmOpen,
        setConfirmOpen,
        deleteId,
        loadData,
        openAdd,
        openEdit,
        handleFileChange,
        saveModal,
        openDeleteConfirm,
        deletePayment,
    };
}
