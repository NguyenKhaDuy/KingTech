import React from 'react';
export default function Info({ icon: Icon, label, value }) {
    return (
        <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <span className="shrink-0 rounded-lg bg-white p-2 text-orange-500">
                <Icon size={18} />
            </span>
            <div className="min-w-0">
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 break-all text-sm font-semibold text-slate-800">{value ?? 'Chưa cập nhật'}</p>
            </div>
        </div>
    );
}
