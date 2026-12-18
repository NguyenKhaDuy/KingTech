import React from 'react';
import { UserRound, RefreshCw } from 'lucide-react';
export default function ProfileHeader({ busy, editing, load, loading }) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <UserRound size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Thông tin cá nhân</h1>
                    <p className="text-sm text-slate-500">Quản lý hồ sơ và thông tin tài khoản nhân viên</p>
                </div>
            </div>
            <button
                disabled={busy || editing}
                onClick={() => load()}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
                <RefreshCw size={17} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
        </header>
    );
}
