import React from 'react';
import { CreditCard, Plus, RefreshCw } from 'lucide-react';
export default function PaymentMethodHeader({ openAdd, loadData, page, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                    <CreditCard size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h2 className="text-2xl font-bold text-slate-800">Quản lý phương thức thanh toán</h2>
                    <p className="text-sm text-slate-500">Quản lý danh mục và biểu tượng thanh toán</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={() => loadData(page)}
                    className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm disabled:opacity-50"
                >
                    <RefreshCw size={16} /> Làm mới
                </button>
                <button
                    disabled={loading}
                    onClick={openAdd}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    <Plus size={18} /> Thêm mới
                </button>
            </div>
        </div>
    );
}
