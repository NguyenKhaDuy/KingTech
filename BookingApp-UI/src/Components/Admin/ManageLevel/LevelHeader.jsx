import React from 'react';
import { Layers, Plus, RefreshCw } from 'lucide-react';
export default function LevelHeader({ handleAdd, loading, loadData, page }) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Layers size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        KingTech / Quản trị
                    </p>
                    <h2 className="text-2xl font-bold text-slate-800">Quản lý cấp bậc</h2>
                    <p className="text-sm text-slate-500">Quản lý cấp bậc kỹ thuật viên trong hệ thống.</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={() => loadData(page)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
                <button
                    disabled={loading}
                    onClick={handleAdd}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    <Plus size={18} /> Thêm cấp bậc
                </button>
            </div>
        </header>
    );
}
