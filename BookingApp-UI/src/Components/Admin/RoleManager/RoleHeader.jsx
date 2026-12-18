import React from 'react';
import { Shield, Plus, RefreshCw } from 'lucide-react';
export default function RoleHeader({ openAdd, loadData, page, loading, busy }) {
    return (
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Shield size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold tracking-wider text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h1 className="text-2xl font-bold text-slate-900">Quản lý vai trò</h1>
                    <p className="text-sm text-slate-500">Quản lý các vai trò trong hệ thống</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading || busy}
                    onClick={() => loadData(page)}
                    className="rounded-xl border bg-white p-3 text-slate-600 disabled:opacity-50"
                    aria-label="Làm mới"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
                <button
                    disabled={loading || busy}
                    onClick={openAdd}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    <Plus size={18} /> Thêm vai trò
                </button>
            </div>
        </header>
    );
}
