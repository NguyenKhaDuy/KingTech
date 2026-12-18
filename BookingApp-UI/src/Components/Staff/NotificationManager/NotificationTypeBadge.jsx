import React from 'react';
export default function NotificationTypeBadge({ t }) {
    const type = typeof t === 'object' ? t?.type : t;
    const colors = {
        INFO: 'bg-blue-50 text-blue-700',
        WARNING: 'bg-amber-50 text-amber-700',
        ERROR: 'bg-red-50 text-red-700',
        SUCCESS: 'bg-emerald-50 text-emerald-700',
    };
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${colors[type] || 'bg-slate-100 text-slate-600'}`}
        >
            {type || 'Chưa xác định'}
        </span>
    );
}
