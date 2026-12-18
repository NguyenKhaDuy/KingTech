import { Mail, ShieldCheck } from 'lucide-react';
import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';

import OtpForm from '../OtpForm/OtpForm';
import { useToast } from '../../../Context/ToastContext';
import { UserContext } from '../../../Context/UserContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function ProfileEmail({ profile, onEmailUpdated }) {
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');

    const { setUser } = useContext(UserContext);
    const { showToast } = useToast();

    const navigate = useNavigate();

    const isValid =
        profile?.email &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
        email.trim() === confirmEmail.trim() &&
        email.trim().toLowerCase() !== profile.email.toLowerCase();

    /* SEND OTP */
    const handleSendOtp = async () => {
        if (!isValid || loading) return;

        try {
            setLoading(true);

            await apiClient.put('/email', {
                old_email: profile.email,
                new_email: email.trim(),
            });

            showToast(
                'OTP đã được gửi về email hiện tại',
                'success',
            );

            setStep(2);
        } catch (error) {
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
            await apiClient.post('/logout/', {});
        } catch (error) {
            console.error('Lỗi đăng xuất:', error);

            showToast(
                'Không thể xác nhận thu hồi phiên đăng nhập trên máy chủ',
                'error',
            );
        } finally {
            localStorage.removeItem('user');

            document.cookie =
                'token=; Max-Age=0; path=/;';

            setUser(null);

            navigate('/login', {
                replace: true,
            });
        }
    };

    /* VERIFY OTP */
    const verifyOtp = async (otp) => {
        if (loading) return;

        if (!/^\d{6}$/.test(otp)) {
            showToast('Vui lòng nhập đủ 6 số OTP', 'error');
            return;
        }

        try {
            setLoading(true);

            await apiClient.post('/verify-otp/', {
                otp,
                email: profile.email,
                type: 'UPDATE_EMAIL',
            });

            showToast(
                'Cập nhật email thành công!',
                'success',
            );

            // Đăng xuất sau khi cập nhật email
            await handleLogout();

            setStep(1);
            setEmail('');
            setConfirmEmail('');
        } catch (error) {
            showToast(
                error.response?.data?.message ||
                    'Lỗi xác thực OTP',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    /* OTP FORM */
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

    /* RENDER */
    return (
        <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Mail className="w-5 h-5 text-orange-500" />
                Cập nhật email
            </h2>

            <div className="space-y-4">
                {/* EMAIL HIỆN TẠI */}
                <div>
                    <label className="text-sm text-gray-500">
                        Email hiện tại
                    </label>

                    <input
                        value={profile?.email || ''}
                        readOnly
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500 bg-gray-100
                            cursor-not-allowed
                        "
                    />
                </div>

                {/* EMAIL MỚI */}
                <div>
                    <label className="text-sm text-gray-500">
                        Email mới
                    </label>

                    <input
                        type="email"
                        value={email}
                        disabled={loading}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Nhập email mới"
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500
                        "
                    />
                </div>

                {/* XÁC NHẬN EMAIL */}
                <div>
                    <label className="text-sm text-gray-500">
                        Xác nhận email mới
                    </label>

                    <input
                        type="email"
                        value={confirmEmail}
                        disabled={loading}
                        onChange={(e) =>
                            setConfirmEmail(e.target.value)
                        }
                        placeholder="Nhập lại email mới"
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500
                        "
                    />
                </div>

                {email &&
                    confirmEmail &&
                    email.trim() !== confirmEmail.trim() && (
                        <p className="text-sm text-red-500">
                            Email xác nhận không khớp
                        </p>
                    )}

                {email &&
                    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                        email.trim(),
                    ) && (
                        <p className="text-sm text-red-500">
                            Email không đúng định dạng
                        </p>
                    )}

                {email &&
                    email.trim().toLowerCase() ===
                        profile?.email?.toLowerCase() && (
                        <p className="text-sm text-red-500">
                            Email mới phải khác email hiện tại
                        </p>
                    )}
            </div>

            {/* SUBMIT */}
            <button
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

                {loading ? 'Đang xử lý...' : 'Lưu email mới'}
            </button>

            <LoadingOverlay show={loading} />
        </div>
    );
}