import React from 'react';
import {
    ArrowLeft,
    CalendarCheck,
    ShieldCheck,
    Headphones,
    Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';

import LoginHeader from '../../../Components/Client/LoginHeader/LoginHeader';
import LoginForm from '../../../Components/Client/LoginForm/LoginForm';

export default function LoginPage() {
    const features = [
        {
            icon: CalendarCheck,
            title: 'Đặt lịch thuận tiện',
            description: 'Lựa chọn dịch vụ và thời gian phù hợp.',
        },
        {
            icon: ShieldCheck,
            title: 'An tâm sử dụng dịch vụ',
            description: 'Kết nối với đội ngũ kỹ thuật viên.',
        },
        {
            icon: Headphones,
            title: 'Hỗ trợ tận tâm',
            description: 'Đồng hành trong quá trình sử dụng dịch vụ.',
        },
    ];

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-50 p-4 sm:p-8">
            {/* Background decoration */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-orange-100/70 blur-3xl"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-orange-100/60 blur-3xl"
            />

            <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_20px_70px_rgba(15,23,42,0.08)] lg:grid-cols-2">
                {/* LEFT SIDE */}
                <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 p-10 text-white lg:flex xl:p-12">
                    {/* Decorative circles */}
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

                    {/* Brand */}
                    <div className="relative z-10 flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
                            <Wrench size={25} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">
                                KingTech
                            </h1>

                            <p className="text-xs text-orange-100">
                                Home Service Platform
                            </p>
                        </div>
                    </div>

                    {/* Introduction */}
                    <div className="relative z-10 my-12">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium">
                            <span className="h-2 w-2 rounded-full bg-orange-200" />
                            Nền tảng dịch vụ tại nhà
                        </div>

                        <h2 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                            Giải pháp sửa chữa
                            <span className="mt-2 block text-orange-200">
                                cho mọi ngôi nhà.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-md text-sm leading-7 text-orange-50">
                            Kết nối với đội ngũ kỹ thuật viên,
                            đặt lịch nhanh chóng và quản lý
                            dịch vụ dễ dàng ngay trên KingTech.
                        </p>

                        {/* Features */}
                        <div className="mt-10 space-y-5">
                            {features.map(
                                ({
                                    icon: Icon,
                                    title,
                                    description,
                                }) => (
                                    <div
                                        key={title}
                                        className="flex items-center gap-4"
                                    >
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10">
                                            <Icon size={23} />
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-semibold">
                                                {title}
                                            </h3>

                                            <p className="mt-1 text-xs leading-relaxed text-orange-100">
                                                {description}
                                            </p>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="relative z-10 border-t border-white/20 pt-6">
                        <p className="text-xs text-orange-100">
                            © {new Date().getFullYear()} KingTech.
                            All rights reserved.
                        </p>
                    </div>
                </section>

                {/* RIGHT SIDE */}
                <section className="flex flex-col px-6 py-7 sm:px-12 sm:py-10 lg:px-14">
                    {/* Back to home */}
                    <Link
                        to="/"
                        className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-orange-600"
                    >
                        <ArrowLeft
                            size={17}
                            className="transition-transform group-hover:-translate-x-1"
                        />

                        Về trang chủ
                    </Link>

                    {/* Login content */}
                    <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-8">
                        <LoginHeader />
                        <LoginForm />
                    </div>

                    {/* Mobile footer */}
                    <p className="text-center text-xs text-slate-400 lg:hidden">
                        © {new Date().getFullYear()} KingTech.
                        All rights reserved.
                    </p>
                </section>
            </div>
        </main>
    );
}