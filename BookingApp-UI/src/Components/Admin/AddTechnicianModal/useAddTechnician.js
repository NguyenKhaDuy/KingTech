import { useState, useEffect, useRef } from 'react';
import getCookie from '../../../utils/getToken.js';
import { useToast } from '../../../Context/ToastContext.jsx';
import apiClient from '../../../utils/apiClient.js';

const EMPTY_FORM = {
    full_name: '',
    email: '',
    phone_number: '',
    address: '',
    dob: '',
    gender: 'Nam',
    working_area: '',
    experience_year: '',
};

// Lấy ID người dùng đang đăng nhập từ LocalStorage
const getCurrentUserId = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');

        return String(user?.id_user || user?.idUser || '').trim();
    } catch {
        return '';
    }
};

export default function useAddTechnician({ show, onClose, onSuccess }) {
    const { showToast } = useToast();

    const [loadingOverLay, setLoadingOverLay] = useState(false);
    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const submitting = useRef(false);
    useEffect(() => {
        if (!show) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [show]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setForm({ ...EMPTY_FORM });
        setError('');
    };

    const handleSubmit = async () => {
        if (submitting.current) return;

        setError('');

        // Lấy token và ID tại thời điểm gửi request
        const token = getCookie('token');
        const staffId = getCurrentUserId();

        if (!token || !staffId) {
            const message = 'Không tìm thấy thông tin người đăng nhập. Vui lòng đăng nhập lại.';

            setError(message);
            showToast(message, 'error');
            return;
        }

        if (!form.full_name.trim() || !form.email.trim() || !form.phone_number.trim()) {
            setError('Vui lòng nhập đầy đủ thông tin');
            return;
        }

        if (
            form.experience_year !== '' &&
            (!Number.isInteger(Number(form.experience_year)) || Number(form.experience_year) < 0)
        ) {
            setError('Số năm kinh nghiệm không hợp lệ');
            return;
        }

        // Payload đúng với RegisterTechnicianRequest
        const payload = {
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            phone_number: form.phone_number.trim(),
            address: form.address.trim(),
            dob: form.dob || null,
            gender: form.gender,
            working_area: form.working_area.trim(),
            experience_year: form.experience_year !== '' ? Number(form.experience_year) : null,

            // ID của ADMIN hoặc STAFF đang đăng nhập
            staffId: staffId,
        };

        try {
            submitting.current = true;
            setLoading(true);
            setLoadingOverLay(true);

            const res = await apiClient.post('/admin/register/technician/', payload);

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.message || 'Thêm kỹ thuật viên thất bại');
            }

            resetForm();

            showToast(data.message || 'Thêm kỹ thuật viên thành công', 'success');

            onSuccess?.();
            onClose?.();
        } catch (err) {
            const message = err.message || 'Thêm kỹ thuật viên không thành công';

            showToast(message, 'error');
            setError(message);
        } finally {
            submitting.current = false;
            setLoading(false);
            setLoadingOverLay(false);
        }
    };

    return { form, setForm, loading, loadingOverLay, error, handleChange, handleSubmit };
}
