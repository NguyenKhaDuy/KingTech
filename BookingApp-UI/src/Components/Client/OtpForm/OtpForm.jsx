import { useEffect, useRef, useState } from 'react';

import { ShieldCheck, Mail, Clock3, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function OtpForm({ email, onVerify }) {
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const [timer, setTimer] = useState(300);
    const [loading, setLoading] = useState(false);

    const inputRefs = useRef([]);
    const { showToast } = useToast();

    useEffect(() => {
        if (timer <= 0) return;

        const interval = setTimeout(() => {
            setTimer((t) => Math.max(t - 1, 0));
        }, 1000);

        return () => clearTimeout(interval);
    }, [timer]);

    const formatTime = () => {
        const m = Math.floor(timer / 60);
        const s = timer % 60;

        return `${m}:${String(s).padStart(2, '0')}`;
    };

    const handleChange = (v, index) => {
        if (!/^\d?$/.test(v)) return;

        const newOtp = [...otp];
        newOtp[index] = v;

        setOtp(newOtp);

        if (v && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }

        if (e.key === 'Enter') {
            handleVerify();
        }
    };

    const resendOtp = async () => {
        if (timer > 0 || loading) return;

        try {
            setLoading(true);

            const res = await apiClient.post('/resend-otp/', {});

            setTimer(300);
            setOtp(['', '', '', '', '', '']);

            inputRefs.current[0]?.focus();

            showToast(res.data?.message || 'Gửi lại mã OTP thành công', 'success');
        } catch (error) {
            showToast(error.response?.data?.message || 'Gửi OTP thất bại', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleVerify = () => {
        if (loading) return;

        const otpCode = otp.join('');

        if (!/^\d{6}$/.test(otpCode)) {
            showToast('Vui lòng nhập đầy đủ 6 số OTP', 'error');
            return;
        }

        if (timer <= 0) {
            showToast('Mã OTP đã hết hạn. Vui lòng gửi lại mã', 'error');
            return;
        }

        onVerify(otpCode);
    };

    return (
        <div className="w-full">

            <div className="mb-8 text-center">
                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
                    <div className="absolute inset-0 rotate-6 rounded-[26px] bg-orange-100/70" />

                    <div className="relative flex h-[68px] w-[68px] items-center justify-center rounded-[22px] border border-orange-100 bg-gradient-to-br from-orange-50 to-white text-orange-600 shadow-sm">
                        <ShieldCheck size={34} strokeWidth={1.7} />
                    </div>
                </div>

                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
                    Xác minh danh tính
                </span>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-[36px]">Xác thực OTP</h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-500">
                    Nhập mã xác thực gồm 6 chữ số được gửi đến email của bạn.
                </p>
            </div>

            <div className="mb-7 flex items-center gap-3.5 rounded-2xl border border-orange-100 bg-orange-50/70 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-white text-orange-600 shadow-sm">
                    <Mail size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-stone-500">Mã OTP được gửi đến</p>

                    <p className="mt-1 break-all text-sm font-semibold text-stone-800">{email}</p>
                </div>
            </div>

            <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-stone-700">Mã xác thực</p>

                <span className="text-xs font-medium text-stone-400">6 chữ số</span>
            </div>

            <div role="group" aria-label="Mã xác thực OTP" className="grid grid-cols-6 gap-1.5 sm:gap-3">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        ref={(el) => {
                            inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        disabled={loading}
                        placeholder="–"
                        aria-label={`Chữ số OTP thứ ${index + 1}`}
                        onChange={(e) => handleChange(e.target.value, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        className={`h-14 w-full min-w-0 rounded-xl border text-center text-xl font-bold tabular-nums outline-none transition-all duration-200 placeholder:font-normal placeholder:text-stone-300 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10 disabled:cursor-not-allowed disabled:opacity-60 sm:h-16 sm:text-2xl ${
                            digit
                                ? 'border-orange-300 bg-orange-50 text-orange-700'
                                : 'border-stone-200 bg-stone-50/50 text-stone-800'
                        } `}
                    />
                ))}
            </div>

            <div
                className={`mt-5 rounded-xl border p-4 transition-colors ${
                    timer <= 0 ? 'border-red-100 bg-red-50' : 'border-stone-100 bg-stone-50'
                } `}
            >
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        {timer <= 0 ? (
                            <AlertCircle size={18} className="text-red-500" />
                        ) : (
                            <Clock3 size={18} strokeWidth={1.8} className="text-orange-500" />
                        )}

                        <span
                            className={`text-xs font-medium sm:text-sm ${
                                timer <= 0 ? 'text-red-600' : 'text-stone-500'
                            } `}
                        >
                            {timer <= 0 ? 'Mã OTP đã hết hạn' : 'Thời gian còn lại'}
                        </span>
                    </div>

                    <span
                        className={`text-sm font-bold tabular-nums ${
                            timer <= 30 ? 'text-red-500' : 'text-orange-600'
                        } `}
                    >
                        {formatTime()}
                    </span>
                </div>

                {/* Progress bar - UI only */}
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
                    <div
                        className={`h-full rounded-full transition-all duration-1000 ease-linear ${
                            timer <= 30 ? 'bg-red-500' : 'bg-gradient-to-r from-orange-600 to-orange-400'
                        } `}
                        style={{
                            width: `${(timer / 300) * 100}%`,
                        }}
                    />
                </div>
            </div>

            <button
                type="button"
                onClick={handleVerify}
                disabled={loading || timer <= 0 || otp.join('').length !== 6}
                className="group mt-6 flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-orange-700 hover:to-orange-600 hover:shadow-orange-500/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/20 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
            >
                Xác nhận OTP
                <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
            </button>

            <div className="mt-7 flex flex-col items-center text-center">
                <p className="text-sm text-stone-500">
                    {timer > 0 ? `Gửi lại mã sau: ${formatTime()}` : 'Bạn chưa nhận được mã?'}
                </p>

                <button
                    type="button"
                    onClick={resendOtp}
                    disabled={timer > 0 || loading}
                    className={`mt-3 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                        timer > 0 || loading
                            ? 'cursor-not-allowed bg-stone-100 text-stone-400'
                            : 'border border-orange-200 bg-orange-50 text-orange-600 hover:border-orange-300 hover:bg-orange-100'
                    } `}
                >
                    <RefreshCw size={16} strokeWidth={2} className={loading ? 'animate-spin' : ''} />

                    {loading ? 'Đang gửi...' : 'Gửi lại mã OTP'}
                </button>
            </div>

            <LoadingOverlay show={loading} />
        </div>
    );
}
