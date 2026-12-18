import React, { useState } from 'react';

import { ArrowLeft, ShieldCheck, LockKeyhole, Mail, KeyRound, Check, Sparkles } from 'lucide-react';

import ForgotEmailForm from '../../../Components/Client/ForgotEmailForm/ForgotEmailForm';
import OtpForm from '../../../Components/Client/OtpForm/OtpForm';
import ResetPasswordForm from '../../../Components/Client/ResetPasswordForm/ResetPasswordForm';

import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../../utils/apiClient';

export default function ForgotPassword() {
    const [step, setStep] = useState(1);
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const { showToast } = useToast();
    const navigate = useNavigate();

    const sendOtp = async (userEmail) => {
        if (loading) return;

        const normalizedEmail = userEmail?.trim();

        if (!normalizedEmail) {
            showToast('Vui lòng nhập email', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            showToast('Email không hợp lệ', 'error');
            return;
        }

        try {
            setLoading(true);

            await apiClient.post(
                '/forgotpassword/send-otp/',
                {},
                {
                    params: {
                        email: normalizedEmail,
                    },
                },
            );

            setEmail(normalizedEmail);

            showToast('Mã OTP đã gửi về email của bạn!', 'success');

            setStep(2);
        } catch (error) {
            console.error('Lỗi gửi OTP:', error.response?.data || error);

            showToast(error.response?.data?.message || 'Không gửi được OTP', 'error');
        } finally {
            setLoading(false);
        }
    };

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
                type: 'FORGOT_PASSWORD',
            };

            await apiClient.post('/verify-otp/', payload);

            showToast('Xác thực thành công!', 'success');

            setStep(3);
        } catch (error) {
            console.error('Lỗi xác thực OTP:', error.response?.data || error);

            showToast(error.response?.data?.message || 'OTP không đúng hoặc đã hết hạn', 'error');
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async (newPassword) => {
        if (loading) return;

        if (step !== 3 || !email) {
            showToast('Vui lòng xác thực OTP trước', 'error');
            return;
        }

        if (!newPassword || !newPassword.trim()) {
            showToast('Vui lòng nhập mật khẩu mới', 'error');
            return;
        }

        try {
            setLoading(true);

            const payload = {
                email,
                password: newPassword,
            };

            await apiClient.post('/forgotpassword/', payload);

            showToast('Đổi mật khẩu thành công!', 'success');

            setEmail('');
            setStep(1);

            navigate('/login', {
                replace: true,
            });
        } catch (error) {
            console.error('Lỗi đặt lại mật khẩu:', error.response?.data || error);

            showToast(error.response?.data?.message || 'Không đổi được mật khẩu', 'error');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        {
            id: 1,
            label: 'Email',
        },
        {
            id: 2,
            label: 'Xác thực',
        },
        {
            id: 3,
            label: 'Mật khẩu',
        },
    ];

    const features = [
        {
            icon: ShieldCheck,
            title: 'Bảo vệ tài khoản',
            description: 'Bảo vệ thông tin và quyền truy cập.',
        },
        {
            icon: Mail,
            title: 'Xác thực qua email',
            description: 'Xác minh bằng mã OTP gồm 6 chữ số.',
        },
        {
            icon: KeyRound,
            title: 'Khôi phục dễ dàng',
            description: 'Hoàn thành chỉ với 3 bước đơn giản.',
        },
    ];

    return (
        <div className="min-h-screen bg-[#fafaf9] font-sans text-stone-900 antialiased">
            <div className="flex min-h-screen flex-col lg:flex-row">

                <aside className="relative hidden w-[44%] shrink-0 overflow-hidden bg-[#fff3e7] lg:flex lg:flex-col">
                    {/* Background decoration */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-50 via-[#fff3e7] to-orange-100"
                    />

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-orange-200/50 blur-[100px]"
                    />

                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-amber-200/40 blur-[120px]"
                    />

                    {/* Grid pattern */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.035]"
                        style={{
                            backgroundImage: `
                                linear-gradient(#c2410c 1px, transparent 1px),
                                linear-gradient(90deg, #c2410c 1px, transparent 1px)
                            `,
                            backgroundSize: '40px 40px',
                        }}
                    />

                    <div className="relative z-10 flex flex-1 flex-col px-10 py-10 xl:px-16 2xl:px-20">
                        {/* Brand */}
                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-600 text-white shadow-lg shadow-orange-600/20">
                                <ShieldCheck size={27} strokeWidth={1.8} />
                            </div>

                            <div>
                                <h2 className="text-xl font-bold tracking-tight text-stone-900">Account Center</h2>

                                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-600">
                                    Account Recovery
                                </p>
                            </div>
                        </div>

                        {/* Main content */}
                        <div className="flex flex-1 flex-col justify-center py-10">
                            {/* Security illustration */}
                            <div className="relative mx-auto mb-10 flex h-64 w-64 items-center justify-center">
                                {/* Decorative rings */}
                                <div className="absolute inset-0 rounded-full border border-dashed border-orange-300/60" />

                                <div className="absolute h-52 w-52 rounded-full border border-orange-200" />

                                <div className="absolute h-40 w-40 rounded-full border border-orange-200/80 bg-orange-200/20" />

                                <div className="absolute h-36 w-36 rounded-full bg-orange-400/20 blur-3xl" />

                                {/* Main shield */}
                                <div className="absolute h-32 w-32 rotate-12 rounded-[36px] bg-orange-200" />

                                <div className="relative flex h-32 w-32 -rotate-6 items-center justify-center rounded-[36px] border border-orange-300 bg-gradient-to-br from-orange-400 to-orange-600 shadow-2xl shadow-orange-600/25">
                                    <ShieldCheck size={66} strokeWidth={1.5} className="text-white" />
                                </div>

                                {/* Floating mail */}
                                <div className="absolute left-0 top-7 flex h-16 w-16 -rotate-6 items-center justify-center rounded-2xl border border-orange-100 bg-white text-orange-600 shadow-xl shadow-orange-900/5">
                                    <Mail size={29} strokeWidth={1.7} />
                                </div>

                                {/* Floating lock */}
                                <div className="absolute bottom-6 right-0 flex h-16 w-16 rotate-6 items-center justify-center rounded-2xl border border-orange-100 bg-white text-orange-600 shadow-xl shadow-orange-900/5">
                                    <LockKeyhole size={29} strokeWidth={1.7} />
                                </div>

                                <Sparkles size={25} className="absolute right-5 top-4 text-orange-500" />

                                <div className="absolute bottom-10 left-6 h-2.5 w-2.5 rounded-full bg-orange-400" />
                            </div>

                            {/* Heading */}
                            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-orange-200 bg-white/60 px-3.5 py-2 text-xs font-semibold text-orange-700">
                                <span className="h-2 w-2 rounded-full bg-orange-500" />
                                Trung tâm khôi phục tài khoản
                            </div>

                            <h1 className="text-4xl font-bold leading-[1.2] tracking-tight text-stone-900 xl:text-5xl">
                                Khôi phục
                                <br />
                                tài khoản.
                                <span className="mt-2 block text-orange-600">Tiếp tục hành trình.</span>
                            </h1>

                            <p className="mt-5 max-w-md text-sm leading-7 text-stone-500 xl:text-base">
                                Lấy lại quyền truy cập tài khoản của bạn với quy trình xác thực đơn giản, nhanh chóng và
                                thuận tiện.
                            </p>

                            {/* Features */}
                            <div className="mt-9 space-y-5">
                                {features.map(({ icon: Icon, title, description }) => (
                                    <div key={title} className="flex items-center gap-4">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-orange-200/70 bg-white/70 text-orange-600 shadow-sm">
                                            <Icon size={23} strokeWidth={1.8} />
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-semibold text-stone-800">{title}</h3>

                                            <p className="mt-1 text-xs leading-5 text-stone-500">{description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between gap-3 border-t border-orange-200/70 pt-6 text-xs text-stone-500">
                            <span>© {new Date().getFullYear()} Account Center</span>

                            <span className="flex items-center gap-1.5">
                                <ShieldCheck size={15} className="text-orange-500" />
                                Account Security
                            </span>
                        </div>
                    </div>
                </aside>

                <main className="relative flex min-h-screen min-w-0 flex-1 flex-col bg-white">
                    {/* Header */}
                    <header className="flex items-center justify-between gap-4 px-5 py-6 sm:px-10 lg:px-12">
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="group inline-flex items-center gap-2.5 rounded-xl px-2 py-2 text-sm font-medium text-stone-500 transition-colors hover:text-orange-600"
                        >
                            <ArrowLeft size={19} className="transition-transform group-hover:-translate-x-1" />
                            Quay lại đăng nhập
                        </button>

                        <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-500 sm:flex">
                            <ShieldCheck size={16} className="text-orange-500" />
                            Khôi phục tài khoản
                        </div>
                    </header>

                    {/* Form area */}
                    <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
                        <div className="w-full max-w-[440px]">
                            {/* Mobile logo */}
                            <div className="mb-10 flex items-center justify-center gap-3 lg:hidden">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-600 text-white shadow-lg shadow-orange-600/20">
                                    <ShieldCheck size={25} />
                                </div>

                                <span className="text-xl font-bold tracking-tight text-stone-900">Account Center</span>
                            </div>

                            <nav aria-label="Tiến trình khôi phục mật khẩu" className="mb-10">
                                <div className="relative flex items-start justify-between">
                                    {/* Background line */}
                                    <div className="absolute left-[16.66%] right-[16.66%] top-[20px] h-0.5 bg-stone-200" />

                                    {/* Active line */}
                                    <div
                                        className="absolute left-[16.66%] top-[20px] h-0.5 bg-orange-500 transition-all duration-500 ease-out"
                                        style={{
                                            width: `${((step - 1) / 2) * 66.68}%`,
                                        }}
                                    />

                                    {steps.map((item) => {
                                        const completed = step > item.id;
                                        const active = step === item.id;

                                        return (
                                            <div
                                                key={item.id}
                                                aria-current={active ? 'step' : undefined}
                                                className="relative z-10 flex w-1/3 flex-col items-center"
                                            >
                                                <div
                                                    className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold transition-all duration-300 ${
                                                        completed
                                                            ? 'border-orange-600 bg-orange-600 text-white'
                                                            : active
                                                              ? 'border-orange-600 bg-orange-600 text-white ring-4 ring-orange-100'
                                                              : 'border-stone-200 bg-white text-stone-400'
                                                    } `}
                                                >
                                                    {completed ? <Check size={19} strokeWidth={2.5} /> : `0${item.id}`}
                                                </div>

                                                <span
                                                    className={`mt-3 text-center text-xs font-semibold sm:text-sm ${
                                                        active || completed ? 'text-orange-600' : 'text-stone-400'
                                                    } `}
                                                >
                                                    {item.label}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </nav>

                            <div className="w-full">
                                {step === 1 && <ForgotEmailForm onSendOtp={sendOtp} />}

                                {step === 2 && <OtpForm email={email} onVerify={verifyOtp} />}

                                {step === 3 && <ResetPasswordForm onReset={resetPassword} />}
                            </div>

                            {/* Security note */}
                            <div className="mt-8 border-t border-stone-100 pt-6">
                                <div className="flex items-start justify-center gap-2 px-2 text-center">
                                    <LockKeyhole
                                        size={15}
                                        strokeWidth={1.8}
                                        className="mt-0.5 shrink-0 text-stone-400"
                                    />

                                    <p className="text-xs leading-5 text-stone-400">
                                        Không chia sẻ mã OTP hoặc mật khẩu của bạn với bất kỳ ai.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <footer className="px-6 py-6 text-center">
                        <p className="text-xs text-stone-400">
                            © {new Date().getFullYear()} Account Center. All rights reserved.
                        </p>
                    </footer>
                </main>
            </div>

            {/* LOADING */}
            <LoadingOverlay show={loading} />
        </div>
    );
}
