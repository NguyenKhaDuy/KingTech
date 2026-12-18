import React from 'react';
import { FileWarning, RefreshCw } from 'lucide-react';
export default function RequestHeader({ reload, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <FileWarning size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h2 className="text-2xl font-bold text-slate-900">Quản lý yêu cầu</h2>
                    <p className="text-sm text-slate-500">Theo dõi yêu cầu sửa chữa và thông tin xử lý.</p>
                </div>
            </div>
            <button
                disabled={loading}
                onClick={reload}
                className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm text-slate-600 disabled:opacity-50"
            >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
        </div>
    );
}
