import React, { useContext, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Loader2, LockKeyhole, Eye, EyeOff, Mail } from 'lucide-react';
import OtpForm from '../../Client/OtpForm/OtpForm.jsx';
import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext.jsx';
import apiClient from '../../../utils/apiClient';
import { errorText, fieldClass } from './profileUtils';
export default function StaffPassword({ profile, disabled }) {
    const { setUser } = useContext(UserContext),
        { showToast } = useToast(),
        navigate = useNavigate();
    const [step, setStep] = useState(1),
        [values, setValues] = useState({ old: '', next: '', confirm: '' }),
        [visible, setVisible] = useState({}),
        [loading, setLoading] = useState(false);
    const lock = useRef(false);
    const valid = Boolean(
        profile.email && values.old && values.next && values.confirm === values.next && values.old !== values.next,
    );
    const sendOtp = async (e) => {
        e.preventDefault();
        if (!valid || disabled || lock.current) return;
        lock.current = true;
        setLoading(true);
        try {
            await apiClient.post('/changepassword/', {
                old_password: values.old,
                new_password: values.next,
                email: profile.email,
            });
            setValues({ old: '', next: '', confirm: '' });
            setVisible({});
            setStep(2);
            showToast('OTP đã được gửi về email', 'success');
        } catch (e) {
            showToast(errorText(e), 'error');
        } finally {
            lock.current = false;
            setLoading(false);
        }
    };
    const verifyOtp = async (otp) => {
        if (disabled || lock.current) return;
        lock.current = true;
        setLoading(true);
        try {
            await apiClient.post('/verify-otp/', { otp, email: profile.email, type: 'CHANGE_PASSWORD' });
            showToast('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.', 'success');
            localStorage.removeItem('user');
            localStorage.removeItem('staffActiveMenu');
            document.cookie = 'token=; Max-Age=0; path=/';
            setUser(null);
            navigate('/login', { replace: true });
        } catch (e) {
            showToast(errorText(e), 'error');
        } finally {
            lock.current = false;
            setLoading(false);
        }
    };
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className="flex items-center gap-3 border-b border-slate-100 p-5">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <ShieldCheck size={22} />
                </div>
                <div>
                    <h2 className="font-bold text-slate-900">Bảo mật tài khoản</h2>
                    <p className="text-xs text-slate-500">Đổi mật khẩu và xác thực qua email</p>
                </div>
            </header>
            {step === 2 ? (
                <div className="space-y-4 p-5">
                    <p className="break-all text-sm text-slate-600">Xác thực OTP gửi đến {profile.email}</p>
                    <div className={loading || disabled ? 'pointer-events-none opacity-60' : ''} aria-busy={loading}>
                        <OtpForm email={profile.email} onVerify={verifyOtp} />
                    </div>
                    {loading && (
                        <p className="flex gap-2 text-sm text-orange-600">
                            <Loader2 size={16} className="animate-spin" /> Đang xác thực...
                        </p>
                    )}
                    <button
                        disabled={loading || disabled}
                        onClick={() => setStep(1)}
                        className="text-sm font-semibold text-orange-600"
                    >
                        Quay lại đổi mật khẩu
                    </button>
                </div>
            ) : (
                <form onSubmit={sendOtp} className="space-y-5 p-5">
                    {[
                        ['old', 'Mật khẩu hiện tại'],
                        ['next', 'Mật khẩu mới'],
                        ['confirm', 'Xác nhận mật khẩu mới'],
                    ].map(([key, label]) => (
                        <label key={key} className="flex flex-col gap-2">
                            <span className="text-sm font-semibold text-slate-700">{label}</span>
                            <span className="relative block">
                                <LockKeyhole
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    required
                                    type={visible[key] ? 'text' : 'password'}
                                    autoComplete={key === 'old' ? 'current-password' : 'new-password'}
                                    value={values[key]}
                                    disabled={disabled || loading}
                                    onChange={(e) => setValues((p) => ({ ...p, [key]: e.target.value }))}
                                    className={`${fieldClass} !pl-10 !pr-12`}
                                />
                                <button
                                    type="button"
                                    aria-label={visible[key] ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                    onClick={() => setVisible((p) => ({ ...p, [key]: !p[key] }))}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                                >
                                    {visible[key] ? <EyeOff size={19} /> : <Eye size={19} />}
                                </button>
                            </span>
                        </label>
                    ))}
                    {values.confirm && values.confirm !== values.next && (
                        <p className="text-sm text-red-600">Mật khẩu xác nhận không khớp.</p>
                    )}
                    {values.next && values.next === values.old && (
                        <p className="text-sm text-red-600">Mật khẩu mới phải khác mật khẩu hiện tại.</p>
                    )}
                    <div className="flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4 text-sm text-orange-800">
                        <Mail size={18} className="shrink-0" />
                        <span className="min-w-0 break-all">
                            Mã OTP sẽ được gửi đến: <strong>{profile.email || 'Chưa cập nhật'}</strong>
                        </span>
                    </div>
                    <button
                        type="submit"
                        disabled={!valid || disabled || loading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />}{' '}
                        {loading ? 'Đang gửi OTP...' : 'Đổi mật khẩu'}
                    </button>
                </form>
            )}
        </section>
    );
}
