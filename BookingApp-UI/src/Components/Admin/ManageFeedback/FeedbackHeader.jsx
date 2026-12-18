import React from 'react';
import { MessageSquare, RefreshCw } from 'lucide-react';
export default function FeedbackHeader({ reload, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <MessageSquare size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h2 className="text-2xl font-bold text-slate-800">Quản lý phản hồi</h2>
                    <p className="text-sm text-slate-500">Theo dõi và xử lý phản hồi khách hàng.</p>
                </div>
            </div>
            <button
                disabled={loading}
                onClick={reload}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm disabled:opacity-50"
            >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
        </div>
    );
}
