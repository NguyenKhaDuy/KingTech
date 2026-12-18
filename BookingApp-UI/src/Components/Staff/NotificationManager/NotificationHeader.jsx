import React from 'react';
import { Bell, Plus, RefreshCw } from 'lucide-react';
export default function NotificationHeader({ openAdd, loadData, page, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Bell size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / NHÂN VIÊN</p>
                    <h2 className="text-2xl font-bold text-slate-800">Quản lý thông báo</h2>
                    <p className="text-sm text-slate-500">Quản lý và gửi thông báo đến người dùng</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={() => loadData(page)}
                    className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm"
                >
                    <RefreshCw size={16} /> Làm mới
                </button>
                <button
                    disabled={loading}
                    onClick={openAdd}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white"
                >
                    <Plus size={18} /> Thêm thông báo
                </button>
            </div>
        </div>
    );
}
