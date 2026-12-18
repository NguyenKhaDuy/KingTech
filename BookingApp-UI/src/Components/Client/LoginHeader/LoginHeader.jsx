import React from 'react';
import logo from '../../../assets/logo.png';

export default function LoginHeader() {
    return (
        <header className="mb-6">
            <div className="mb-6 flex items-center gap-3">
                <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-orange-50 p-2 text-orange-500">
                    <img src={logo} alt="KingTech" className="h-full w-full object-contain" />
                </div>

                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">
                        King<span className="text-orange-500">Tech</span>
                    </h2>

                    <p className="text-xs text-slate-500">Home Service Platform</p>
                </div>
            </div>

            <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">Đăng nhập tài khoản</p>

                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Chào mừng trở lại!</h1>

                <p className="text-sm leading-6 text-slate-500">
                    Chọn loại tài khoản để đăng nhập vào hệ thống KingTech.
                </p>
            </div>
        </header>
    );
}
