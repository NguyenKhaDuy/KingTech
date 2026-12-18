import React from 'react';
import { statuses, statusColors } from './promotionUtils';
export default function PromotionStatus({ value }) {
    return (
        <span
            className={
                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ' +
                (statusColors[value] || 'bg-slate-100 text-slate-600')
            }
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {statuses[value] || value || '—'}
        </span>
    );
}
