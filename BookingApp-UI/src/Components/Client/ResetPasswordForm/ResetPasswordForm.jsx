import React, { useState } from 'react';

import {
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    CircleCheck,
} from 'lucide-react';

import { useToast } from '../../../Context/ToastContext';

export default function ResetPasswordForm({ onReset }) {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { showToast } = useToast();

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!password) {
            showToast(
                'Vui lòng nhập mật khẩu mới!',
                'error',
            );
            return;
        }

        if (password !== confirm) {
            showToast(
                'Mật khẩu xác nhận không khớp!',
                'error',
            );
            return;
        }

        onReset(password);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="w-full"
        >

            <div className="mb-8 text-center">

                <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">

                    <div className="absolute inset-0 rotate-6 rounded-[26px] bg-orange-100/70" />

                    <div className="relative flex h-[68px] w-[68px] items-center justify-center rounded-[22px] border border-orange-100 bg-gradient-to-br from-orange-50 to-white text-orange-600 shadow-sm">

                        <LockKeyhole
                            size={33}
                            strokeWidth={1.7}
                        />
                    </div>
                </div>

                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">
                    Thiết lập mật khẩu
                </span>

                <h2 className="mt-3 text-3xl font-bold tracking-tight text-stone-900 sm:text-[36px]">
                    Đặt lại mật khẩu
                </h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-stone-500">
                    Tạo mật khẩu mới để tiếp tục
                    truy cập tài khoản của bạn.
                </p>
            </div>

            <div className="mb-7 flex items-center gap-3.5 rounded-2xl border border-emerald-100 bg-emerald-50/80 p-4">

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">

                    <CircleCheck
                        size={23}
                        strokeWidth={1.8}
                    />
                </div>

                <div>
                    <p className="text-sm font-semibold text-emerald-700">
                        Xác thực thành công
                    </p>

                    <p className="mt-1 text-xs leading-5 text-emerald-600">
                        Bạn có thể thiết lập mật khẩu mới.
                    </p>
                </div>
            </div>

            <div className="mb-5">

                <label
                    htmlFor="new-password"
                    className="mb-2.5 block text-sm font-semibold text-stone-700"
                >
                    Mật khẩu mới

                    <span className="ml-1 text-orange-500">
                        *
                    </span>
                </label>

                <div className="group relative">

                    {/* Left icon */}
                    <LockKeyhole
                        size={20}
                        strokeWidth={1.8}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-orange-500"
                    />

                    {/* Password input */}
                    <input
                        id="new-password"
                        type={showPass ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="Nhập mật khẩu mới"
                        value={password}
                        onChange={(e) =>
                            setPassword(e.target.value)
                        }
                        className="
                            h-14 w-full rounded-xl
                            border border-stone-200
                            bg-stone-50/50
                            pl-12 pr-12
                            text-sm font-medium
                            text-stone-800
                            placeholder:font-normal
                            placeholder:text-stone-400
                            outline-none
                            transition-all duration-200
                            hover:border-stone-300
                            focus:border-orange-500
                            focus:bg-white
                            focus:ring-4
                            focus:ring-orange-500/10
                        "
                    />

                    {/* Toggle password */}
                    <button
                        type="button"
                        aria-label={
                            showPass
                                ? 'Ẩn mật khẩu'
                                : 'Hiện mật khẩu'
                        }
                        onClick={() =>
                            setShowPass(!showPass)
                        }
                        className="
                            absolute right-3 top-1/2
                            flex h-9 w-9
                            -translate-y-1/2
                            items-center justify-center
                            rounded-lg
                            text-stone-400
                            transition-colors
                            hover:bg-orange-50
                            hover:text-orange-600
                        "
                    >
                        {showPass ? (
                            <EyeOff
                                size={20}
                                strokeWidth={1.8}
                            />
                        ) : (
                            <Eye
                                size={20}
                                strokeWidth={1.8}
                            />
                        )}
                    </button>
                </div>
            </div>

            <div className="mb-7">

                <label
                    htmlFor="confirm-password"
                    className="mb-2.5 block text-sm font-semibold text-stone-700"
                >
                    Xác nhận mật khẩu

                    <span className="ml-1 text-orange-500">
                        *
                    </span>
                </label>

                <div className="group relative">

                    {/* Left icon */}
                    <LockKeyhole
                        size={20}
                        strokeWidth={1.8}
                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-orange-500"
                    />

                    {/* Confirm input */}
                    <input
                        id="confirm-password"
                        type={
                            showConfirm
                                ? 'text'
                                : 'password'
                        }
                        autoComplete="new-password"
                        placeholder="Nhập lại mật khẩu mới"
                        value={confirm}
                        onChange={(e) =>
                            setConfirm(e.target.value)
                        }
                        className="
                            h-14 w-full rounded-xl
                            border border-stone-200
                            bg-stone-50/50
                            pl-12 pr-12
                            text-sm font-medium
                            text-stone-800
                            placeholder:font-normal
                            placeholder:text-stone-400
                            outline-none
                            transition-all duration-200
                            hover:border-stone-300
                            focus:border-orange-500
                            focus:bg-white
                            focus:ring-4
                            focus:ring-orange-500/10
                        "
                    />

                    {/* Toggle confirm password */}
                    <button
                        type="button"
                        aria-label={
                            showConfirm
                                ? 'Ẩn mật khẩu xác nhận'
                                : 'Hiện mật khẩu xác nhận'
                        }
                        onClick={() =>
                            setShowConfirm(!showConfirm)
                        }
                        className="
                            absolute right-3 top-1/2
                            flex h-9 w-9
                            -translate-y-1/2
                            items-center justify-center
                            rounded-lg
                            text-stone-400
                            transition-colors
                            hover:bg-orange-50
                            hover:text-orange-600
                        "
                    >
                        {showConfirm ? (
                            <EyeOff
                                size={20}
                                strokeWidth={1.8}
                            />
                        ) : (
                            <Eye
                                size={20}
                                strokeWidth={1.8}
                            />
                        )}
                    </button>
                </div>
            </div>

            <button
                type="submit"
                className="
                    group flex h-14 w-full
                    items-center justify-center gap-2.5
                    rounded-xl
                    bg-gradient-to-r
                    from-orange-600 to-orange-500
                    text-sm font-semibold text-white
                    shadow-lg shadow-orange-500/20
                    transition-all duration-200
                    hover:-translate-y-0.5
                    hover:from-orange-700
                    hover:to-orange-600
                    hover:shadow-orange-500/30
                    active:translate-y-0
                    active:scale-[0.98]
                    focus-visible:outline-none
                    focus-visible:ring-4
                    focus-visible:ring-orange-500/20
                "
            >
                <LockKeyhole
                    size={18}
                    strokeWidth={1.8}
                />

                Đặt lại mật khẩu

                <ArrowRight
                    size={19}
                    className="transition-transform group-hover:translate-x-1"
                />
            </button>
        </form>
    );
}