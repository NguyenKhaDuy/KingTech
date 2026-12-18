import { useEffect, useState, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext';
import apiClient from '../../../utils/apiClient';

const EMPTY_FORM = {
    id_notifi: '',
    title: '',
    message: '',
    id_type: '',
    sendTo: 'ALL',
    userId: '',
};

export default function useNotificationManager() {
    const { user } = useContext(UserContext);
    const { showToast } = useToast();

    let storedUser = null;

    try {
        storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {}

    const staffId = user?.id_user || user?.idUser || storedUser?.id_user || storedUser?.idUser || '';

    const [detail, setDetail] = useState(null);
    const [data, setData] = useState([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(false);

    const [deleteId, setDeleteId] = useState(null);
    const [loadingDelete, setLoadingDelete] = useState(false);

    const [types, setTypes] = useState([]);

    const [sendForm, setSendForm] = useState({ ...EMPTY_FORM });
    const [form, setForm] = useState({
        ...EMPTY_FORM,
    });

    // LẤY DANH SÁCH LOẠI THÔNG BÁO
    const loadTypes = async (signal) => {
        try {
            const res = await apiClient.get('/admin/notification-type/select/', {
                signal,
            });

            if (signal?.aborted) return;

            const json = res.data;

            setTypes(Array.isArray(json?.data) ? json.data : []);
        } catch (error) {
            if (signal?.aborted || error.code === 'ERR_CANCELED') {
                return;
            }

            console.error('Load type error:', error);
        }
    };

    // LẤY DANH SÁCH THÔNG BÁO
    const loadData = async (pageIndex = 0, signal) => {
        try {
            setLoading(true);

            const res = await apiClient.get('/admin/notifications/', {
                params: {
                    pageNo: pageIndex + 1,
                },
                signal,
            });

            if (signal?.aborted) return;

            const json = res.data;

            setData(Array.isArray(json?.data) ? json.data : []);

            setTotalPages(Math.max(1, Number(json?.total_page) || 1));

            setPage(Math.max(0, (Number(json?.current_page) || pageIndex + 1) - 1));
        } catch (error) {
            if (signal?.aborted || error.code === 'ERR_CANCELED') {
                return;
            }

            console.error('Fetch notification error:', error);

            showToast(error.response?.data?.message || 'Không thể tải danh sách thông báo!', 'error');
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    };

    // KHỞI TẠO DỮ LIỆU
    useEffect(() => {
        const controller = new AbortController();

        loadData(0, controller.signal);
        loadTypes(controller.signal);

        return () => controller.abort();
    }, []);

    // CHỌN THÔNG BÁO ĐỂ GỬI
    const selectNotification = (item) => {
        setSendForm({
            id_notifi: item.id_notify,
            title: item.title,
            message: item.message,
            type: item.type,
            id_type: item.id_type || '',
            sendTo: 'ALL',
            userId: '',
        });

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    // MỞ MODAL THÊM THÔNG BÁO
    const openAdd = () => {
        setEditing(null);

        setForm({
            ...EMPTY_FORM,
        });

        setModalOpen(true);
    };

    // MỞ MODAL CẬP NHẬT THÔNG BÁO
    const openEdit = async (item) => {
        if (types.length === 0) {
            await loadTypes();
        }

        setEditing(item);

        setForm({
            id_notifi: item.id_notify,
            title: item.title,
            message: item.message,
            id_type: item.id_type,
            sendTo: 'ALL',
            userId: '',
        });

        setModalOpen(true);
    };

    // MỞ MODAL XÁC NHẬN XÓA
    const handleDelete = (id) => {
        setDeleteId(id);
    };

    // XÁC NHẬN XÓA THÔNG BÁO
    const confirmDelete = async () => {
        if (!deleteId || loadingDelete || loading) return;

        try {
            setLoadingDelete(true);
            setLoading(true);

            await apiClient.delete(`/admin/notifications/id=${encodeURIComponent(deleteId)}`);

            setSendForm((previous) => (previous.id_notifi === deleteId ? { ...EMPTY_FORM } : previous));
            showToast('Xóa thành công!', 'success');

            // Quay về trang trước nếu xóa phần tử cuối cùng
            const nextPage = data.length === 1 && page > 0 ? page - 1 : page;

            await loadData(nextPage);
        } catch (error) {
            console.error('Delete notification error:', error);

            showToast(error.response?.data?.message || 'Xóa không thành công!', 'error');
        } finally {
            setLoading(false);
            setLoadingDelete(false);
            setDeleteId(null);
        }
    };

    const cancelDelete = () => {
        if (loadingDelete) return;

        setDeleteId(null);
    };

    // THÊM / CẬP NHẬT THÔNG BÁO
    const handleSave = async () => {
        if (loading) return;

        if (!staffId) {
            showToast('Không tìm thấy ID người đăng nhập.', 'error');
            return;
        }

        if (!form.title.trim() || !form.message.trim() || !form.id_type) {
            showToast('Vui lòng nhập đầy đủ thông tin thông báo.', 'warning');
            return;
        }

        const payload = {
            id_notify: editing?.id_notify || null,
            title: form.title.trim(),
            message: form.message.trim(),
            id_type: String(form.id_type),
            idStaff: String(staffId),
        };

        try {
            setLoading(true);

            if (editing) {
                await apiClient.put('/admin/notification/', payload);
            } else {
                await apiClient.post('/admin/notification/', payload);
            }

            if (editing)
                setSendForm((previous) =>
                    previous.id_notifi === editing.id_notify
                        ? { ...previous, title: payload.title, message: payload.message, id_type: payload.id_type }
                        : previous,
                );
            setModalOpen(false);
            setEditing(null);

            showToast(editing ? 'Cập nhật thông báo thành công!' : 'Thêm thông báo thành công!', 'success');

            await loadData(page);
        } catch (error) {
            console.error('Save notification error:', error);

            showToast(error.response?.data?.message || 'Lưu không thành công!', 'error');
        } finally {
            setLoading(false);
        }
    };

    // GỬI THÔNG BÁO CHO TOÀN BỘ NGƯỜI DÙNG
    const sendToAll = async () => {
        const payload = {
            id_notification: sendForm.id_notifi,
            dateTime: null,
            emailUser: [],
        };

        try {
            setLoading(true);

            await apiClient.post('/admin/notification/send/all/', payload);

            showToast('Đã gửi thông báo cho toàn bộ người dùng!', 'success');

            return true;
        } catch (error) {
            console.error('Send notification error:', error);

            showToast(error.response?.data?.message || 'Gửi thông báo thất bại!', 'error');

            return false;
        } finally {
            setLoading(false);
        }
    };

    // GỬI THÔNG BÁO CHO NGƯỜI DÙNG CỤ THỂ
    const sendToUser = async () => {
        const payload = {
            id_notification: sendForm.id_notifi,
            dateTime: null,
            emailUser: [sendForm.userId.trim()],
        };

        try {
            setLoading(true);

            await apiClient.post('/admin/notification/send/user/', payload);

            showToast(`Đã gửi thông báo cho ${sendForm.userId.trim()}!`, 'success');

            return true;
        } catch (error) {
            console.error('Send notification error:', error);

            showToast(error.response?.data?.message || 'Gửi thông báo thất bại!', 'error');

            return false;
        } finally {
            setLoading(false);
        }
    };

    // XỬ LÝ GỬI THÔNG BÁO
    const sendNotification = async () => {
        if (loading) return;

        if (!sendForm.title.trim() || !sendForm.message.trim()) {
            showToast('Vui lòng nhập tiêu đề và nội dung!', 'warning');
            return;
        }

        if (!sendForm.id_notifi) {
            showToast('Vui lòng chọn thông báo cần gửi!', 'warning');
            return;
        }

        if (sendForm.sendTo === 'USER' && !sendForm.userId.trim()) {
            showToast('Vui lòng nhập Email/UserId người nhận!', 'warning');
            return;
        }

        let success;

        if (sendForm.sendTo === 'ALL') {
            success = await sendToAll();
        } else {
            success = await sendToUser();
        }

        // Chỉ reset form khi gửi thành công
        if (success) {
            setSendForm({
                ...EMPTY_FORM,
            });
        }
    };

    return {
        detail,
        setDetail,

        data,

        modalOpen,
        setModalOpen,

        editing,

        page,
        totalPages,
        loading,

        deleteId,
        loadingDelete,

        types,

        form,
        setForm,

        loadData,
        loadTypes,
        sendForm,
        setSendForm,
        selectNotification,

        openAdd,
        openEdit,

        handleDelete,
        confirmDelete,
        cancelDelete,

        handleSave,
        sendNotification,
    };
}
