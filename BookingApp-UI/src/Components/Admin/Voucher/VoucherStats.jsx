import React from 'react';
import { TicketPercent } from 'lucide-react';
import { colors } from './voucherUtils';
export default function VoucherStats({ stats, loading }) {
    return (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 2xl:grid-cols-8">
            {stats.map(([l, n, c]) => (
                <div key={l} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className={`mb-3 inline-flex rounded-xl p-2 ${colors[c] || colors.slate}`}>
                        <TicketPercent size={20} />
                    </div>
                    <p className="text-xs text-slate-500">{l}</p>
                    <p className="mt-1 text-2xl font-bold">{loading ? '—' : n}</p>
                </div>
            ))}
        </div>
    );
}
