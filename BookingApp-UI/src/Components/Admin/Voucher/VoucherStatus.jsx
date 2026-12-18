import React from 'react';
import { colors, statuses } from './voucherUtils';
export default function VoucherStatus({ value }) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${colors[statuses[value]?.[1]] || colors.slate}`}
        >
            {statuses[value]?.[0] || value || '—'}
        </span>
    );
}
