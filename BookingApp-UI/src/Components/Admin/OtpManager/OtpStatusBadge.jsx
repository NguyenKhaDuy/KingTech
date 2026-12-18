import React from 'react';
export default function OtpStatusBadge({ status }) {
    const [label, style] = {
        VALID: ['Còn hiệu lực', 'bg-emerald-50 text-emerald-700'],
        USED: ['Đã sử dụng', 'bg-blue-50 text-blue-700'],
        EXPIRED: ['Hết hạn', 'bg-red-50 text-red-700'],
    }[status] || [status || 'Không xác định', 'bg-slate-100 text-slate-600'];
    return (
        <span
            title={status}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${style}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {label}
        </span>
    );
}
