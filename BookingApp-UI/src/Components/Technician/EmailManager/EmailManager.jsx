import { Mail, ShieldCheck } from 'lucide-react';
import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import OtpForm from '../../../Components/Client/OtpForm/OtpForm';
import { useToast } from '../../../Context/ToastContext';
import { UserContext } from '../../../Context/UserContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function EmailManager() {
    const { user, setUser } = useContext(UserContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [currentEmail, setCurrentEmail] = useState('');
    const [email, setEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');

    /* GET TECHNICIAN ID */
    const getTechnicianId = () => {
        if (user?.id_user) {
            return user.id_user;
        }

        try {
            const localUser = localStorage.getItem('user');

            return localUser
                ? JSON.parse(localUser)?.id_user ?? null
                : null;
        } catch {
            return null;
        }
    };

    const id_user = getTechnicianId();

    /* FETCH CURRENT EMAIL */
    useEffect(() => {
        if (!id_user) return;

        const controller = new AbortController();

        const fetchProfile = async () => {
            try {
                setLoading(true);
                setCurrentEmail('');

                const res = await apiClient.get(
                    `/technician/profile/id=${encodeURIComponent(id_user)}`,
                    {
                        signal: controller.signal,
                    },
                );

                if (controller.signal.aborted) return;

                if (!res.data?.data) {
                    throw new Error('Không có dữ liệu');
                }

                setCurrentEmail(res.data.data.email || '');
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                showToast(
                    'Lỗi tải email: ' +
                        (
                            error.response?.data?.message ||
                            error.message
                        ),
                    'error',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchProfile();

        return () => controller.abort();
    }, [id_user, showToast]);

    /* VALIDATE EMAIL */
    const normalizedEmail = email.trim();
    const normalizedConfirmEmail = confirmEmail.trim();

    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail,
    );

    const isValid = Boolean(
        currentEmail &&
        normalizedEmail &&
        normalizedConfirmEmail &&
        isEmailValid &&
        normalizedEmail === normalizedConfirmEmail &&
        normalizedEmail.toLowerCase() !==
            currentEmail.trim().toLowerCase()
    );

    /* SEND OTP */
    const handleSendOtp = async () => {
        if (loading || !isValid) return;

        try {
            setLoading(true);

            const payload = {
                old_email: currentEmail,
                new_email: normalizedEmail,
            };

            await apiClient.put('/email', payload);

            showToast(
                'OTP đã gửi về email hiện tại',
                'success',
            );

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
            // Thu hồi Refresh Token trên backend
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

        if (!/^\d{6}$/.test(String(otp))) {
            showToast(
                'Vui lòng nhập đầy đủ 6 số OTP',
                'error',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                otp,
            };

            await apiClient.post('/verify-otp/', payload);

            showToast(
                'Đổi email thành công!',
                'success',
            );

            setEmail('');
            setConfirmEmail('');
            setStep(1);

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

    /* OTP SCREEN */
    if (step === 2) {
        return (
            <>
                <OtpForm
                    email={currentEmail}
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
                <Mail className="w-5 h-5 text-orange-500" />
                Cập nhật email
            </h2>

            <div className="space-y-4">
                {/* CURRENT EMAIL */}
                <div>
                    <label className="text-sm text-gray-500">
                        Email hiện tại
                    </label>

                    <input
                        type="email"
                        value={currentEmail}
                        readOnly
                        placeholder="Email hiện tại"
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border bg-gray-100
                            cursor-not-allowed
                        "
                    />
                </div>

                {/* NEW EMAIL */}
                <div>
                    <label className="text-sm text-gray-500">
                        Email mới
                    </label>

                    <input
                        type="email"
                        value={email}
                        disabled={loading}
                        onChange={(e) =>
                            setEmail(e.target.value)
                        }
                        placeholder="Nhập email mới"
                        autoComplete="email"
                        className={`
                            mt-1 w-full p-4 rounded-xl
                            border outline-orange-500
                            disabled:bg-gray-100
                            ${
                                email && !isEmailValid
                                    ? 'border-red-400'
                                    : 'border-gray-300'
                            }
                        `}
                    />

                    {email && !isEmailValid && (
                        <p className="text-sm text-red-500 mt-1">
                            Email không đúng định dạng
                        </p>
                    )}

                    {normalizedEmail &&
                        normalizedEmail.toLowerCase() ===
                            currentEmail.trim().toLowerCase() && (
                            <p className="text-sm text-red-500 mt-1">
                                Email mới không được trùng email hiện tại
                            </p>
                        )}
                </div>

                {/* CONFIRM EMAIL */}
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
                        className={`
                            mt-1 w-full p-4 rounded-xl
                            border outline-orange-500
                            disabled:bg-gray-100
                            ${
                                confirmEmail &&
                                normalizedEmail !==
                                    normalizedConfirmEmail
                                    ? 'border-red-400'
                                    : 'border-gray-300'
                            }
                        `}
                    />

                    {email &&
                        confirmEmail &&
                        normalizedEmail !==
                            normalizedConfirmEmail && (
                            <p className="text-sm text-red-500 mt-1">
                                Email xác nhận không khớp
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
                    : 'Lưu email mới'}
            </button>

            <LoadingOverlay show={loading} />
        </div>
    );
}