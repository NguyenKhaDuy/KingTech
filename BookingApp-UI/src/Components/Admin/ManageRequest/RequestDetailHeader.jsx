import React from 'react';
import { X, ClipboardList } from 'lucide-react';
export default function RequestDetailHeader({ detail, setOpen }) {
    return (
        <div className="flex items-center gap-3 border-b bg-white p-5">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <ClipboardList size={24} />
            </div>
            <div className="min-w-0 flex-1">
                <h3 className="text-xl font-bold text-slate-900">Chi tiết yêu cầu</h3>
                <p className="break-all text-xs text-slate-500">Mã: {detail.id_request}</p>
            </div>
            <button
                aria-label="Đóng"
                onClick={() => setOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
                <X size={20} />
            </button>
        </div>
    );
}
