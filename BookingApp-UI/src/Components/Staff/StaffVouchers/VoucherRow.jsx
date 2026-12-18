import React from 'react';
import { Eye, Pencil, Send, UserRound, TicketPercent } from 'lucide-react';
import Status from './VoucherStatus';
import { money, staffNameOf, staffIdOf } from './voucherUtils';
export default function VoucherRow({ v, open }) {
    const pct = Math.min(
        100,
        Math.max(0, Number(v.maxUsage) > 0 ? (100 * (Number(v.usedCount) || 0)) / Number(v.maxUsage) : 0),
    );
    return (
        <tr className="hover:bg-slate-50">
            <td className="p-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
                        <TicketPercent size={20} />
                    </div>
                    <div className="min-w-0">
                        <p className="break-all font-bold text-orange-600">{v.code}</p>
                        <p className="text-xs text-slate-500">{v.name}</p>
                    </div>
                </div>
            </td>
            <td className="p-4">
                <strong className="text-lg text-orange-600">{v.discountValue ?? '—'}%</strong>
                <p className="text-xs text-slate-500">Tối đa {money(v.maxDiscount)}</p>
            </td>
            <td className="p-4">
                <p>
                    {v.usedCount ?? 0}/{v.maxUsage ?? 0}
                </p>
                <div className="mt-2 h-2 w-24 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-orange-500" style={{ width: `${pct}%` }} />
                </div>
            </td>
            <td className="p-4 text-xs">
                <p>{v.startDate || '—'}</p>
                <p className="mt-1 text-slate-500">{v.endDate || '—'}</p>
            </td>
            <td className="p-4">
                <Status value={v.status} />
            </td>
            <td className="p-4">
                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><UserRound size={17} /></div>
                    <div className="min-w-0">
                        <p className="font-medium text-slate-700">{staffNameOf(v) || 'Chưa có thông tin'}</p>
                        {staffIdOf(v) && <p title={staffIdOf(v)} className="max-w-[140px] truncate text-xs text-slate-400">{staffIdOf(v)}</p>}
                    </div>
                </div>
            </td>
            <td className="p-4">
                <div className="flex gap-1">
                    {[
                        ['detail', Eye, 'Chi tiết', 'bg-orange-50 text-orange-600'],
                        ['edit', Pencil, 'Chỉnh sửa', 'bg-blue-50 text-blue-600'],
                        ['send', Send, 'Gửi voucher', 'bg-emerald-50 text-emerald-600'],
                    ].map(([t, I, l, c]) => (
                        <button
                            key={t}
                            title={l}
                            aria-label={l}
                            onClick={() => open(t, v)}
                            className={`rounded-lg p-2 hover:brightness-95 ${c}`}
                        >
                            <I size={16} />
                        </button>
                    ))}
                </div>
            </td>
        </tr>
    );
}
