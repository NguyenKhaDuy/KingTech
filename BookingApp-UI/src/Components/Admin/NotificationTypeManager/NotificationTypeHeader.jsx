import React from 'react';
import { Bell, Plus, RefreshCw } from 'lucide-react';
export default function NotificationTypeHeader({ openAdd, loadData, page, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                    <Bell size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold tracking-wide text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h2 className="text-2xl font-bold text-slate-900">Quản lý loại thông báo</h2>
                    <p className="text-sm text-slate-500">Quản lý danh mục phân loại thông báo hệ thống</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={() => loadData(page)}
                    className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-medium text-slate-600 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
                <button
                    disabled={loading}
                    onClick={openAdd}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    <Plus size={18} /> Thêm loại thông báo
                </button>
            </div>
        </div>
    );
}
