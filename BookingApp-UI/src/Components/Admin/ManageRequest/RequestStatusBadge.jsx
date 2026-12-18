import React from 'react';
export const statuses = {
    PENDING: ['Chờ xử lý', 'bg-amber-50 text-amber-700'],
    WAITING_FOR_TECHNICIAN: ['Đang tìm thợ', 'bg-amber-50 text-amber-700'],
    RECEIVED: ['Đã nhận', 'bg-blue-50 text-blue-700'],
    RECEIVING: ['Đang thực hiện', 'bg-purple-50 text-purple-700'],
    COMPLETED: ['Hoàn thành', 'bg-emerald-50 text-emerald-700'],
    INCOMPLETE: ['Chưa hoàn thành', 'bg-orange-50 text-orange-700'],
    CANCEL: ['Đã hủy', 'bg-red-50 text-red-700'],
    CLOSED: ['Đã đóng', 'bg-slate-100 text-slate-600'],
    ACCEPTED: ['Đã chấp nhận', 'bg-blue-50 text-blue-700'],
    DONE: ['Hoàn tất', 'bg-emerald-50 text-emerald-700'],
};
export default function RequestStatusBadge({ status }) {
    const [label, color] = statuses[status] || [status || '—', 'bg-slate-100 text-slate-600'];
    return (
        <span
            title={status}
            className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${color}`}
        >
            {label}
        </span>
    );
}
