import { useContext, useEffect, useRef, useState, useCallback } from 'react';
import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext.jsx';
import apiClient from '../../../utils/apiClient';
import { toForm, errorText, dateInput } from './profileUtils';
export default function useStaffProfile() {
    const { user } = useContext(UserContext);
    const { showToast } = useToast();
    let stored;
    try {
        stored = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {}
    const userId = String(user?.id_user || user?.idUser || stored?.id_user || stored?.idUser || '').trim();
    const [profile, setProfile] = useState(null),
        [form, setForm] = useState(toForm({})),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(''),
        [editing, setEditing] = useState(false),
        [saving, setSaving] = useState(false),
        [uploading, setUploading] = useState(false),
        [avatarFile, setAvatarFile] = useState(null),
        [preview, setPreview] = useState('');
    const fileRef = useRef(null),
        busyRef = useRef(false),
        requestRef = useRef(null);
    const load = useCallback(async () => {
        requestRef.current?.abort();
        const c = new AbortController();
        requestRef.current = c;
        setLoading(true);
        setError('');
        try {
            if (!userId) throw new Error('Không tìm thấy ID người dùng. Vui lòng đăng nhập lại.');
            const res = await apiClient.get(`/staff/profile/id=${encodeURIComponent(userId)}`, { signal: c.signal });
            const p = res.data?.data;
            if (!p || typeof p !== 'object' || Array.isArray(p)) throw new Error('Dữ liệu hồ sơ không hợp lệ');
            if (!c.signal.aborted) {
                setProfile(p);
                setForm(toForm(p));
                setEditing(false);
            }
        } catch (e) {
            if (!c.signal.aborted) setError(errorText(e));
        } finally {
            if (!c.signal.aborted) setLoading(false);
        }
    }, [userId]);
    useEffect(() => {
        load();
        return () => requestRef.current?.abort();
    }, [load]);
    useEffect(() => {
        if (!avatarFile) {
            setPreview('');
            return;
        }
        const url = URL.createObjectURL(avatarFile);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [avatarFile]);
    const cancel = () => {
        setForm(toForm(profile || {}));
        setEditing(false);
    };
    const save = async (e) => {
        e.preventDefault();
        if (busyRef.current || !editing) return;
        const staffId = profile?.id_user;
        if (!staffId) {
            showToast('Không tìm thấy ID nhân viên', 'error');
            return;
        }
        if (
            !form.full_name.trim() ||
            !form.address.trim() ||
            !/^[0-9+][0-9\s-]{7,14}$/.test(form.phone_number.trim()) ||
            !['Nam', 'Nữ'].includes(form.gender)
        ) {
            showToast('Vui lòng kiểm tra thông tin cá nhân.', 'warning');
            return;
        }
        const now = new Date();
        const today = dateInput([now.getFullYear(), now.getMonth() + 1, now.getDate()]);
        if (form.dob && form.dob > today) {
            showToast('Ngày sinh không hợp lệ.', 'error');
            return;
        }
        busyRef.current = true;
        setSaving(true);
        try {
            const res = await apiClient.put('/staff/profile', {
                full_name: form.full_name.trim(),
                email: profile.email,
                gender: form.gender,
                phone_number: form.phone_number.trim(),
                address: form.address.trim(),
                dob: form.dob || null,
                staffId: String(staffId),
            });
            showToast(res.data?.message || 'Cập nhật thông tin thành công', 'success');
            await load();
        } catch (e) {
            showToast(errorText(e), 'error');
        } finally {
            busyRef.current = false;
            setSaving(false);
        }
    };
    const chooseAvatar = (e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        if (!f) return;
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type) || f.size > 5 * 1024 * 1024) {
            showToast('Chọn ảnh JPG, PNG hoặc WEBP tối đa 5 MB.', 'error');
            return;
        }
        setAvatarFile(f);
    };
    const upload = async () => {
        if (!avatarFile || !userId || busyRef.current) return;
        busyRef.current = true;
        setUploading(true);
        try {
            const body = new FormData();
            body.append('id_user', userId);
            body.append('avatar', avatarFile);
            const res = await apiClient.put('/staff/profile/avatar/', body);
            showToast(res.data?.message || 'Cập nhật ảnh đại diện thành công', 'success');
            setAvatarFile(null);
            await load();
        } catch (e) {
            showToast(errorText(e), 'error');
        } finally {
            busyRef.current = false;
            setUploading(false);
        }
    };
    return {
        profile,
        form,
        setForm,
        loading,
        error,
        editing,
        setEditing,
        saving,
        uploading,
        avatarFile,
        setAvatarFile,
        preview,
        fileRef,
        load,
        cancel,
        save,
        chooseAvatar,
        upload,
        busy: loading || saving || uploading,
    };
}
