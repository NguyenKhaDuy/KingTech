import React from 'react';
import { Gift, Plus, RefreshCw } from 'lucide-react';
import { button, primary } from './promotionUtils';
export default function PromotionHeader({ loading, refresh, open }) {
    return (
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Gift size={24} />
                </div>
                <div>
                    <p className="text-xs font-semibold tracking-wider text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h1 className="text-2xl font-bold text-slate-900">Quản lý khuyến mãi</h1>
                    <p className="text-sm text-slate-500">Quản lý chương trình ưu đãi và dịch vụ áp dụng</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button className={button + ' bg-white'} disabled={loading} onClick={() => refresh((n) => n + 1)}>
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
                <button className={primary} onClick={() => open('add')}>
                    <Plus size={18} /> Thêm khuyến mãi
                </button>
            </div>
        </header>
    );
}
