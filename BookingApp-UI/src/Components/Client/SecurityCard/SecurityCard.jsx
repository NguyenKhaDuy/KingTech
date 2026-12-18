import { ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

import OtpForm from '../OtpForm/OtpForm';
import { useToast } from '../../../Context/ToastContext';
import { UserContext } from '../../../Context/UserContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function ProfilePassword({ profile }) {
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);

    const { setUser } = useContext(UserContext);
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const isValid = Boolean(
        oldPassword &&
        newPassword &&
        confirmPassword &&
        newPassword === confirmPassword
    );

    /* SEND OTP */
    const handleSendOtp = async () => {
        if (loading || !isValid) return;

        if (!profile?.email) {
            showToast('Không tìm thấy email người dùng', 'error');
            return;
        }

        if (oldPassword === newPassword) {
            showToast(
                'Mật khẩu mới không được trùng mật khẩu hiện tại',
                'error',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                old_password: oldPassword,
                new_password: newPassword,
                email: profile.email,
            };

            await apiClient.post('/changepassword/', payload);

            showToast('OTP đã được gửi về email', 'success');

            setStep(2);
        } catch (error) {
            console.error(
                'Lỗi gửi OTP:',
                error.response?.status,
            );

            showToast(
                error.response?.data?.message ||
                    'Không thể gửi OTP',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    /* LOGOUT */
    const handleLogout = async () => {
        try {
            // Yêu cầu backend thu hồi Refresh Token
            await apiClient.post('/logout/', {});
        } catch (error) {
            console.error(
                'Lỗi đăng xuất:',
                error.response?.status,
            );

            showToast(
                'Không thể xác nhận đã thu hồi phiên đăng nhập trên máy chủ',
                'warning',
            );
        } finally {
            localStorage.removeItem('user');

            document.cookie = 'token=; Max-Age=0; path=/';

            setUser(null);

            navigate('/login', {
                replace: true,
            });
        }
    };

    /* VERIFY OTP */
    const verifyOtp = async (otp) => {
        if (loading) return;

        if (!profile?.email) {
            showToast('Không tìm thấy email người dùng', 'error');
            return;
        }

        if (!/^\d{6}$/.test(String(otp))) {
            showToast('Vui lòng nhập đầy đủ 6 số OTP', 'error');
            return;
        }

        try {
            setLoading(true);

            const payload = {
                otp,
                email: profile.email,
                type: 'CHANGE_PASSWORD',
            };

            await apiClient.post('/verify-otp/', payload);

            showToast(
                'Đổi mật khẩu thành công',
                'success',
            );

            /* RESET PASSWORD */
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');

            setShowOldPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);

            setStep(1);

            /* LOGOUT */
            await handleLogout();
        } catch (error) {
            console.error(
                'Lỗi xác thực OTP:',
                error.response?.status,
            );

            showToast(
                error.response?.data?.message ||
                    'Lỗi xác thực OTP',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    if (!profile) return null;

    /* OTP SCREEN */
    if (step === 2) {
        return (
            <>
                <OtpForm
                    email={profile.email}
                    onVerify={verifyOtp}
                />

                <LoadingOverlay show={loading} />
            </>
        );
    }

    return (
        <div className="bg-white p-6 rounded-xl shadow">
            {/* HEADER */}
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-orange-500" />
                Đổi mật khẩu
            </h2>

            <div className="space-y-4">
                {/* MẬT KHẨU HIỆN TẠI */}
                <div>
                    <label className="text-sm text-gray-500">
                        Mật khẩu hiện tại
                    </label>

                    <div className="relative mt-1">
                        <input
                            type={
                                showOldPassword
                                    ? 'text'
                                    : 'password'
                            }
                            value={oldPassword}
                            onChange={(e) =>
                                setOldPassword(e.target.value)
                            }
                            disabled={loading}
                            autoComplete="current-password"
                            className="
                                w-full p-3 pr-12
                                border border-gray-300
                                rounded-xl
                                outline-none
                                focus:border-orange-500
                                focus:ring-2
                                focus:ring-orange-200
                                disabled:bg-gray-100
                            "
                        />

                        <button
                            type="button"
                            disabled={loading}
                            aria-label={
                                showOldPassword
                                    ? 'Ẩn mật khẩu hiện tại'
                                    : 'Hiện mật khẩu hiện tại'
                            }
                            onClick={() =>
                                setShowOldPassword(
                                    (prev) => !prev,
                                )
                            }
                            className="
                                absolute right-3 top-1/2
                                -translate-y-1/2
                                text-gray-400
                                hover:text-orange-500
                            "
                        >
                            {showOldPassword ? (
                                <EyeOff className="w-5 h-5" />
                            ) : (
                                <Eye className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </div>

                {/* MẬT KHẨU MỚI */}
                <div>
                    <label className="text-sm text-gray-500">
                        Mật khẩu mới
                    </label>

                    <div className="relative mt-1">
                        <input
                            type={
                                showNewPassword
                                    ? 'text'
                                    : 'password'
                            }
                            value={newPassword}
                            onChange={(e) =>
                                setNewPassword(e.target.value)
                            }
                            disabled={loading}
                            autoComplete="new-password"
                            className="
                                w-full p-3 pr-12
                                border border-gray-300
                                rounded-xl
                                outline-none
                                focus:border-orange-500
                                focus:ring-2
                                focus:ring-orange-200
                                disabled:bg-gray-100
                            "
                        />

                        <button
                            type="button"
                            disabled={loading}
                            aria-label={
                                showNewPassword
                                    ? 'Ẩn mật khẩu mới'
                                    : 'Hiện mật khẩu mới'
                            }
                            onClick={() =>
                                setShowNewPassword(
                                    (prev) => !prev,
                                )
                            }
                            className="
                                absolute right-3 top-1/2
                                -translate-y-1/2
                                text-gray-400
                                hover:text-orange-500
                            "
                        >
                            {showNewPassword ? (
                                <EyeOff className="w-5 h-5" />
                            ) : (
                                <Eye className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </div>

                {/* XÁC NHẬN MẬT KHẨU */}
                <div>
                    <label className="text-sm text-gray-500">
                        Nhập lại mật khẩu
                    </label>

                    <div className="relative mt-1">
                        <input
                            type={
                                showConfirmPassword
                                    ? 'text'
                                    : 'password'
                            }
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(
                                    e.target.value,
                                )
                            }
                            disabled={loading}
                            autoComplete="new-password"
                            className={`
                                w-full p-3 pr-12
                                border rounded-xl
                                outline-none
                                focus:ring-2
                                disabled:bg-gray-100
                                ${
                                    confirmPassword &&
                                    newPassword !== confirmPassword
                                        ? 'border-red-400 focus:ring-red-100'
                                        : 'border-gray-300 focus:border-orange-500 focus:ring-orange-200'
                                }
                            `}
                        />

                        <button
                            type="button"
                            disabled={loading}
                            aria-label={
                                showConfirmPassword
                                    ? 'Ẩn mật khẩu xác nhận'
                                    : 'Hiện mật khẩu xác nhận'
                            }
                            onClick={() =>
                                setShowConfirmPassword(
                                    (prev) => !prev,
                                )
                            }
                            className="
                                absolute right-3 top-1/2
                                -translate-y-1/2
                                text-gray-400
                                hover:text-orange-500
                            "
                        >
                            {showConfirmPassword ? (
                                <EyeOff className="w-5 h-5" />
                            ) : (
                                <Eye className="w-5 h-5" />
                            )}
                        </button>
                    </div>

                    {confirmPassword &&
                        newPassword !== confirmPassword && (
                            <p className="text-red-500 text-sm mt-2">
                                Mật khẩu xác nhận không khớp
                            </p>
                        )}
                </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
                type="button"
                disabled={!isValid || loading}
                onClick={handleSendOtp}
                className={`
                    mt-6 w-full py-3 rounded-xl
                    font-semibold flex items-center
                    justify-center gap-2 transition
                    ${
                        isValid && !loading
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }
                `}
            >
                <ShieldCheck className="w-5 h-5" />

                {loading
                    ? 'Đang xử lý...'
                    : 'Đổi mật khẩu'}
            </button>

            <LoadingOverlay show={loading} />
        </div>
    );
}