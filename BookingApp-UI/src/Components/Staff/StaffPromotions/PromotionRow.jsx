import React from 'react';
import { Eye, Pencil, TicketPercent } from 'lucide-react';
import { money } from './promotionUtils';
import PromotionStatusBadge from './PromotionStatusBadge';

export default function PromotionRow({ row, openDetail }) {
    return (
        <tr className="border-b border-slate-100 hover:bg-slate-50/70">
            <td className="w-[30%] px-4 py-5">
                <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                        <TicketPercent size={20} />
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{row.name || '—'}</p>
                        <p title={row.description} className="max-w-[380px] truncate text-xs text-slate-500">
                            {row.description || '—'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {Array.isArray(row.promotionServiceDTOS) ? row.promotionServiceDTOS.length : 0} dịch vụ ·
                            SL: {row.totalQuantity ?? '—'}
                        </p>
                    </div>
                </div>
            </td>
            <td className="w-[22%] px-4 py-5">
                <p className="text-xl font-bold text-orange-600">{row.discountValue ?? 0}%</p>
                <p className="text-xs text-slate-500">Tối đa: {money(row.maxDiscount)}</p>
                <p className="text-xs text-slate-500">Đơn từ: {money(row.minOrderValue)}</p>
            </td>
            <td className="w-[19%] whitespace-nowrap px-4 py-5 text-xs text-slate-600">
                <p>Từ: {row.startDate || '—'}</p>
                <p className="mt-1">Đến: {row.endDate || '—'}</p>
            </td>
            <td className="px-4 py-5">
                <PromotionStatusBadge status={row.promotionStatus} />
            </td>
            <td className="px-4 py-5">
                <div className="flex justify-center gap-1.5">
                    <button
                        type="button"
                        title="Chi tiết"
                        aria-label="Chi tiết"
                        onClick={() => openDetail(row)}
                        className="rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100"
                    >
                        <Eye size={16} />
                    </button>
                    <button
                        type="button"
                        title="Cập nhật"
                        aria-label="Cập nhật"
                        onClick={() => openDetail(row, 'edit')}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                    >
                        <Pencil size={16} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
