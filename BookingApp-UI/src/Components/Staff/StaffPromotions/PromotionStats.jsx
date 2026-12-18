import React from 'react';
import { Gift, CheckCircle, Clock, PauseCircle, CalendarX, XCircle } from 'lucide-react';

const cards = [
    [Gift, 'Tổng trên trang', null, 'bg-orange-50 text-orange-600'],
    [CheckCircle, 'Đang áp dụng', 'ACTIVE', 'bg-emerald-50 text-emerald-600'],
    [Clock, 'Sắp diễn ra', 'DRAFT', 'bg-blue-50 text-blue-600'],
    [PauseCircle, 'Tạm dừng', 'PAUSED', 'bg-amber-50 text-amber-600'],
    [CalendarX, 'Hết hạn', 'EXPIRED', 'bg-slate-100 text-slate-600'],
    [XCircle, 'Đã hủy', 'CANCELLED', 'bg-red-50 text-red-600'],
];
export default function PromotionStats({ rows }) {
    return (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {cards.map(([Icon, label, status, color]) => (
                <div key={label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
                        <Icon size={21} />
                    </div>
                    <p className="text-xs font-medium text-slate-500">{label}</p>
                    <p className="mt-1 text-3xl font-bold text-slate-900">
                        {status ? rows.filter((r) => r.promotionStatus === status).length : rows.length}
                    </p>
                </div>
            ))}
        </div>
    );
}
