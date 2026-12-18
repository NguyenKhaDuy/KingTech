import React from 'react';
import { Gift, Plus, RefreshCw } from 'lucide-react';
export default function PromotionHeader({ openCreate, refresh, loading, busy }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                    <Gift size={28} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / VẬN HÀNH</p>
                    <h1 className="text-2xl font-bold text-slate-900">Quản lý khuyến mãi</h1>
                    <p className="text-sm text-slate-500">Quản lý ưu đãi và dịch vụ áp dụng</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={refresh}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
                <button
                    disabled={busy}
                    onClick={openCreate}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
                >
                    <Plus size={18} /> Thêm khuyến mãi
                </button>
            </div>
        </div>
    );
}
