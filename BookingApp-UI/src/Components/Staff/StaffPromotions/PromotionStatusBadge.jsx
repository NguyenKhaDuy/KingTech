import React from 'react';
import { statusLabels } from './promotionUtils';
export default function PromotionStatusBadge({ status }) {
    const colors = {
        ACTIVE: 'bg-emerald-50 text-emerald-700',
        DRAFT: 'bg-blue-50 text-blue-600',
        PAUSED: 'bg-amber-50 text-amber-700',
        EXPIRED: 'bg-slate-100 text-slate-600',
        CANCELLED: 'bg-red-50 text-red-700',
    };
    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${colors[status] || colors.DRAFT}`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {statusLabels[status] || status || '—'}
        </span>
    );
}
