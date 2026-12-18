import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { ArrowLeft, CalendarCheck, Wrench, ClipboardList, Headphones, Check } from 'lucide-react';

import RegisterForm from '../../../Components/Client/RegisterForm/RegisterForm';
import OtpForm from '../../../Components/Client/OtpForm/OtpForm';

import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

const FEATURES = [
    {
        icon: CalendarCheck,
        title: 'Đặt lịch nhanh chóng',
        description: 'Chủ động lựa chọn thời gian phù hợp.',
    },
    {
        icon: Wrench,
        title: 'Đa dạng dịch vụ sửa chữa',
        description: 'Đáp ứng nhu cầu sửa chữa tại nhà.',
    },
    {
        icon: ClipboardList,
        title: 'Theo dõi yêu cầu dễ dàng',
        description: 'Quản lý tiến độ dịch vụ ngay trên hệ thống.',
    },
    {
        icon: Headphones,
        title: 'Hỗ trợ tận tâm',
        description: 'Đồng hành trong quá trình sử dụng dịch vụ.',
    },
];

export default function Register() {
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');

    const { showToast } = useToast();
    const navigate = useNavigate();

    /* REGISTER SUCCESS */
    const onRegisterSuccess = (userEmail) => {
        const normalizedEmail = userEmail?.trim();

        if (!normalizedEmail) {
            showToast('Không tìm thấy thông tin email', 'error');
            return;
        }

        setEmail(normalizedEmail);
        setStep(2);
    };

    /* VERIFY OTP */
    const verifyOtp = async (otp) => {
        if (loading) return;

        const otpValue = String(otp ?? '').trim();

        if (!/^\d{6}$/.test(otpValue)) {
            showToast('OTP phải có 6 chữ số', 'error');
            return;
        }

        if (!email) {
            showToast('Không tìm thấy thông tin email', 'error');
            setStep(1);
            return;
        }

        try {
            setLoading(true);

            const payload = {
                otp: otpValue,
                email,
                type: 'REGISTER',
            };

            await apiClient.post('/verify-otp/', payload);

            showToast('Đăng ký thành công!', 'success');

            setEmail('');
            setStep(1);

            navigate('/login', {
                replace: true,
            });
        } catch (error) {
            console.error('Lỗi xác thực OTP:', error.response?.data || error);

            showToast(error.response?.data?.message || 'OTP không chính xác hoặc đã hết hạn', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-4 sm:p-8">
            {/* BACKGROUND DECORATION */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-orange-100/70 blur-3xl"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-orange-100/60 blur-3xl"
            />

            <div className="relative grid w-full max-w-7xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.08)] lg:grid-cols-[0.85fr_1.15fr]">
            
                <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 p-10 text-white lg:flex xl:p-12">
                    {/* DECORATION */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-40 -top-32 h-[420px] w-[420px] rounded-full border border-white/15"
                    />

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-16 h-[300px] w-[300px] rounded-full border border-white/15"
                    />

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-white/10"
                    />

                    {/* BRAND */}
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
                            <Wrench size={25} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">KingTech</h1>

                            <p className="text-xs text-orange-100">Home Service Platform</p>
                        </div>
                    </div>

                    {/* INTRODUCTION */}
                    <div className="relative z-10 my-12">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium">
                            <span className="h-2 w-2 rounded-full bg-orange-200" />
                            Trải nghiệm dịch vụ KingTech
                        </div>

                        <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                            Chăm sóc ngôi nhà
                            <span className="mt-2 block text-orange-200">của bạn dễ dàng hơn.</span>
                        </h2>

                        <p className="mt-5 max-w-md text-sm leading-7 text-orange-50">
                            Tạo tài khoản KingTech để kết nối với đội ngũ kỹ thuật viên, đặt lịch sửa chữa và quản lý
                            các dịch vụ tại nhà.
                        </p>

                        {/* FEATURES */}
                        <div className="mt-10 space-y-6">
                            {FEATURES.map(({ icon: Icon, title, description }) => (
                                <div key={title} className="flex items-center gap-4">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10">
                                        <Icon size={23} />
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-semibold">{title}</h3>

                                        <p className="mt-1 text-xs leading-relaxed text-orange-100">{description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* FOOTER */}
                    <div className="relative z-10 border-t border-white/20 pt-6">
                        <p className="text-xs text-orange-100">
                            © {new Date().getFullYear()} KingTech. All rights reserved.
                        </p>
                    </div>
                </section>

                <section className="flex flex-col px-5 py-7 sm:px-10 sm:py-10 xl:px-14">
                    {/* BACK TO HOME */}
                    <Link
                        to="/"
                        className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-orange-600"
                    >
                        <ArrowLeft size={17} className="transition-transform group-hover:-translate-x-1" />
                        Về trang chủ
                    </Link>

                    <div className="mx-auto flex w-full max-w-[580px] flex-1 flex-col justify-center py-8">
                        {/* REGISTER STEPS */}
                        <RegisterSteps step={step} />

                        {/* STEP 1: REGISTER */}
                        {step === 1 && <RegisterForm onRegisterSuccess={onRegisterSuccess} />}

                        {/* STEP 2: VERIFY OTP */}
                        {step === 2 && (
                            <div className="mx-auto w-full max-w-md py-8">
                                <OtpForm email={email} onVerify={verifyOtp} />
                            </div>
                        )}
                    </div>

                    {/* MOBILE FOOTER */}
                    <p className="text-center text-xs text-slate-400 lg:hidden">
                        © {new Date().getFullYear()} KingTech. All rights reserved.
                    </p>
                </section>
            </div>

            <LoadingOverlay show={loading} />
        </main>
    );
}

function RegisterSteps({ step }) {
    return (
        <div className="mb-8 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:gap-4">
            {/* STEP 1 */}
            <div className="flex items-center gap-2.5">
                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        step === 2 ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'
                    } `}
                >
                    {step === 2 ? <Check size={18} /> : '1'}
                </div>

                <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Bước 01</p>

                    <p
                        className={`text-xs font-semibold sm:text-sm ${
                            step === 1 ? 'text-orange-600' : 'text-green-600'
                        }`}
                    >
                        Thông tin
                    </p>
                </div>
            </div>

            {/* CONNECTOR */}
            <div className={`h-[2px] flex-1 rounded-full ${step === 2 ? 'bg-orange-400' : 'bg-slate-200'}`} />

            {/* STEP 2 */}
            <div className="flex items-center gap-2.5">
                <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                        step === 2 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-500'
                    } `}
                >
                    2
                </div>

                <div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">Bước 02</p>

                    <p
                        className={`text-xs font-semibold sm:text-sm ${
                            step === 2 ? 'text-orange-600' : 'text-slate-500'
                        }`}
                    >
                        Xác thực OTP
                    </p>
                </div>
            </div>
        </div>
    );
}
