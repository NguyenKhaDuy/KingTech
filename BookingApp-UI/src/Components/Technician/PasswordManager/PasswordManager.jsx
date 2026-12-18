import { useState, useContext, useCallback, useEffect } from 'react';
import apiClient from '../../../utils/apiClient';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { UserContext } from '../../../Context/UserContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../Context/ToastContext';
import OtpForm from '../../../Components/Client/OtpForm/OtpForm';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';

export default function PasswordManager() {
    const { user, setUser } = useContext(UserContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [currentEmail, setCurrentEmail] = useState('');

    // ẨN / HIỆN MẬT KHẨU
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const getTechnicianId = () => {
        if (user?.id_user) return user.id_user;
        try {
            return JSON.parse(localStorage.getItem('user'))?.id_user ?? null;
        } catch {
            return null;
        }
    };

    const id_user = getTechnicianId();

    const fetchProfile = useCallback(async (signal) => {
        try {
            setLoading(true);
            setCurrentEmail('');
            const res = await apiClient.get(
                `/technician/profile/id=${encodeURIComponent(id_user)}`,
                { signal },
            );
            if (signal.aborted) return;
            if (!res.data?.data) throw new Error('Không có dữ liệu');
            setCurrentEmail(res.data.data.email || '');
        } catch (err) {
            if (signal.aborted || err.code === 'ERR_CANCELED') return;
            showToast('Lỗi load email: ' + (err.response?.data?.message || err.message), 'error');
        } finally {
            if (!signal.aborted) setLoading(false);
        }
    }, [id_user, showToast]);

    useEffect(() => {
        if (!id_user) return;
        const controller = new AbortController();
        fetchProfile(controller.signal);
        return () => controller.abort();
    }, [fetchProfile, id_user]);

    const isValid = Boolean(currentEmail && oldPassword && newPassword && confirmPassword &&
        newPassword === confirmPassword && newPassword !== oldPassword);

    // GỬI OTP
    const handleSendOtp = async () => {
        if (loading || !isValid) return;
        try {
            setLoading(true);
            await apiClient.post('/changepassword/', {
                old_password: oldPassword,
                new_password: newPassword,
                email: currentEmail,
            });

            showToast('OTP đã được gửi về email', 'success');

            setStep(2);
        } catch (err) {
            showToast(err.response?.data?.message || 'Không thể gửi OTP', 'error');
        } finally {
            setLoading(false);
        }
    };

    // LOGOUT
    const handleLogout = async () => {
        try {
            await apiClient.post('/logout/', {});
        } catch (error) {
            showToast('Không thể xác nhận thu hồi phiên đăng nhập trên máy chủ', 'warning');
        }

        localStorage.removeItem('user');
        setUser(null);

        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    };

    // VERIFY OTP
    const verifyOtp = async (otp) => {
        if (loading) return;
        if (!/^\d{6}$/.test(String(otp))) {
            showToast('Vui lòng nhập đầy đủ 6 số OTP', 'error');
            return;
        }
        try {
            setLoading(true);
            await apiClient.post('/verify-otp/', {
                email: currentEmail,
                otp: otp,
                type: 'CHANGE_PASSWORD',
            });

            showToast('Đổi mật khẩu thành công', 'success');

            await handleLogout();

            navigate('/login', {
                replace: true,
            });

            setStep(1);
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');

            // Reset trạng thái ẩn/hiện
            setShowOldPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);
        } catch (error) {
            showToast(error.response?.data?.message || 'Lỗi xác thực OTP', 'error');
        } finally {
            setLoading(false);
        }
    };

    // OTP
    if (step === 2) {
        return (
            <>
                <OtpForm email={currentEmail} onVerify={verifyOtp} />
                <LoadingOverlay show={loading} />
            </>
        );
    }

    return (
        <div className="w-full bg-white shadow rounded-lg p-6">
            <div className="flex items-center gap-2 mb-4">
                <Lock size={20} className="text-orange-500" />

                <h2 className="text-lg font-semibold">Cập nhật mật khẩu</h2>
            </div>

            {/* MẬT KHẨU CŨ */}
            <label className="block text-sm text-gray-600 mb-1">Mật khẩu cũ</label>

            <div className="relative mb-4">
                <input
                    type={showOldPassword ? 'text' : 'password'}
                    className="
                        w-full
                        p-4
                        pr-12
                        rounded-xl
                        border
                        outline-orange-500
                    "
                    placeholder="Nhập mật khẩu cũ..."
                    value={oldPassword}
                    disabled={loading}
                    onChange={(e) => setOldPassword(e.target.value)}
                />

                <button
                    type="button"
                    onClick={() => setShowOldPassword((prev) => !prev)}
                    className="
                        absolute
                        right-3
                        top-1/2
                        -translate-y-1/2
                        text-gray-500
                        hover:text-orange-500
                        transition
                    "
                >
                    {showOldPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>

            {/* MẬT KHẨU MỚI */}
            <label className="block text-sm text-gray-600 mb-1">Mật khẩu mới</label>

            <div className="relative mb-4">
                <input
                    type={showNewPassword ? 'text' : 'password'}
                    className="
                        w-full
                        p-4
                        pr-12
                        rounded-xl
                        border
                        outline-orange-500
                    "
                    placeholder="Nhập mật khẩu mới..."
                    value={newPassword}
                    disabled={loading}
                    onChange={(e) => setNewPassword(e.target.value)}
                />

                <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    className="
                        absolute
                        right-3
                        top-1/2
                        -translate-y-1/2
                        text-gray-500
                        hover:text-orange-500
                        transition
                    "
                >
                    {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>

            {/* XÁC NHẬN MẬT KHẨU */}
            <label className="block text-sm text-gray-600 mb-1">Xác nhận mật khẩu mới</label>

            <div className="relative mb-5">
                <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="
                        w-full
                        p-4
                        pr-12
                        rounded-xl
                        border
                        outline-orange-500
                    "
                    placeholder="Nhập lại mật khẩu mới..."
                    value={confirmPassword}
                    disabled={loading}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                />

                <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="
                        absolute
                        right-3
                        top-1/2
                        -translate-y-1/2
                        text-gray-500
                        hover:text-orange-500
                        transition
                    "
                >
                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
            </div>

            {/* PASSWORD KHÔNG KHỚP */}
            {newPassword && confirmPassword && newPassword !== confirmPassword && (
                <p className="text-sm text-red-500 -mt-3 mb-3">Mật khẩu không khớp</p>
            )}

            {newPassword && newPassword === oldPassword && (
                <p className="text-sm text-red-500 mb-3">Mật khẩu mới phải khác mật khẩu cũ</p>
            )}

            {/* BUTTON */}
            <button
                disabled={!isValid || loading}
                onClick={handleSendOtp}
                className={`
                    w-full
                    py-2
                    rounded-lg
                    flex
                    items-center
                    justify-center
                    gap-2
                    transition

                    ${
                        isValid && !loading
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                    }
                `}
            >
                {loading ? 'Đang xử lý...' : 'Gửi OTP xác nhận'}
            </button>

            <LoadingOverlay show={loading} />
        </div>
    );
}
