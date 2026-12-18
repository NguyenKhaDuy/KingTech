import React from 'react';
import { Grid2X2, Plus, RefreshCw } from 'lucide-react';
export default function ServiceHeader({ openAdd, loadData, page, loading, busy }) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Grid2X2 size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Quản lý dịch vụ</h1>
                    <p className="text-sm text-slate-500">Quản lý danh mục dịch vụ KingTech</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading || busy}
                    onClick={() => loadData(page)}
                    aria-label="Làm mới"
                    className="rounded-xl border bg-white p-3 disabled:opacity-50"
                >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                </button>
                <button
                    disabled={loading || busy}
                    onClick={openAdd}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    <Plus size={18} />
                    Thêm dịch vụ
                </button>
            </div>
        </header>
    );
}
