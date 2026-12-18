import React, { useState } from 'react';

import { Mail, ArrowRight, Info } from 'lucide-react';

export default function ForgotEmailForm({ onSendOtp }) {
    const [email, setEmail] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSendOtp(email);
    };

    return (
        <form onSubmit={handleSubmit} className="w-full">

            <div className="mb-8 text-center">
                {/* Icon */}
                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
                    <div className="absolute inset-0 rotate-6 rounded-[26px] bg-orange-100/70" />

                    <div className="relative flex h-[68px] w-[68px] items-center justify-center rounded-[22px] border border-orange-100 bg-gradient-to-br from-orange-50 to-white text-orange-600 shadow-sm">
                        <Mail size={32} strokeWidth={1.7} />
                    </div>
                </div>

                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
                    Khôi phục tài khoản
                </span>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-[36px]">Quên mật khẩu?</h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-500">
                    Nhập địa chỉ email của bạn để nhận mã OTP xác minh và khôi phục mật khẩu.
                </p>
            </div>

            <div className="mb-6">
                <label htmlFor="forgot-email" className="mb-2.5 block text-sm font-semibold text-stone-700">
                    Địa chỉ email
                    <span className="ml-1 text-orange-500">*</span>
                </label>

                <div className="group relative">
                    <Mail
                        size={20}
                        strokeWidth={1.8}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-orange-500"
                    />

                    <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        placeholder="example@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-14 w-full rounded-xl border border-stone-200 bg-stone-50/50 pl-12 pr-4 text-sm font-medium text-stone-800 outline-none transition-all duration-200 placeholder:font-normal placeholder:text-stone-400 hover:border-stone-300 focus:border-orange-500 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                    />
                </div>

                <p className="mt-2.5 text-xs leading-5 text-stone-400">Sử dụng địa chỉ email đã đăng ký tài khoản.</p>
            </div>

            <button
                type="submit"
                className="group flex h-14 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-orange-700 hover:to-orange-600 hover:shadow-orange-500/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/20 active:translate-y-0 active:scale-[0.98]"
            >
                Gửi mã OTP
                <ArrowRight size={19} strokeWidth={2} className="transition-transform group-hover:translate-x-1" />
            </button>

            <div className="mt-6 flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50/70 p-4">
                <Info size={19} strokeWidth={1.8} className="mt-0.5 shrink-0 text-orange-500" />

                <p className="text-xs leading-5 text-orange-800/80">
                    Nếu không nhận được email, hãy kiểm tra hộp thư Spam hoặc Thư rác của bạn.
                </p>
            </div>
        </form>
    );
}
