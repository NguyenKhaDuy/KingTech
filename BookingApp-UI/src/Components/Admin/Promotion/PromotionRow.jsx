import React from 'react';
import { Eye, Pencil, Trash2, TicketPercent, UserRound } from 'lucide-react';
import { money } from './promotionUtils';
import Status from './PromotionStatus';
export default function PromotionRow({ item: p, onAction }) {
    return (
        <tr className="hover:bg-slate-50">
            <td className="p-4">
                <div className="flex gap-3">
                    <div className="h-fit rounded-xl bg-orange-50 p-3 text-orange-600">
                        <TicketPercent size={20} />
                    </div>
                    <div className="min-w-0">
                        <p className="truncate font-semibold" title={p.name}>
                            {p.name}
                        </p>
                        <p className="truncate text-xs text-slate-500" title={p.description}>
                            {p.description || 'Không có mô tả'}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                            {p.promotionServiceDTOS?.length || 0} dịch vụ · SL: {p.totalQuantity ?? '—'}
                        </p>
                    </div>
                </div>
            </td>
            <td className="p-4">
                <strong className="text-xl text-orange-600">{p.discountValue ?? '—'}%</strong>
                <p className="text-xs text-slate-500">Tối đa: {money(p.maxDiscount)}</p>
                <p className="text-xs text-slate-500">Đơn từ: {money(p.minOrderValue)}</p>
            </td>
            <td className="p-4 text-xs text-slate-600">
                <p>Từ: {p.startDate || '—'}</p>
                <p className="mt-1">Đến: {p.endDate || '—'}</p>
            </td>
            <td className="p-4">
                <Status value={p.promotionStatus} />
            </td>
            <td className="p-4">
                <div className="flex items-start gap-2">
                    <div className="shrink-0 rounded-full bg-orange-50 p-2 text-orange-600"><UserRound size={16} /></div>
                    <div className="min-w-0">
                        <p className="break-words font-semibold text-slate-800">{p.staffName || '—'}</p>
                        <p className="mt-1 break-all text-xs text-slate-500">ID: {p.idStaff || '—'}</p>
                    </div>
                </div>
            </td>
            <td className="p-3">
                <div className="flex justify-center gap-1">
                    {[
                        ['detail', Eye, 'Xem chi tiết', 'bg-orange-50 text-orange-600'],
                        ['edit', Pencil, 'Chỉnh sửa', 'bg-blue-50 text-blue-600'],
                        ['delete', Trash2, 'Xóa', 'bg-red-50 text-red-600'],
                    ].map(([type, Icon, label, color]) => (
                        <button
                            key={type}
                            title={label}
                            aria-label={label}
                            className={'rounded-lg p-2 hover:brightness-95 ' + color}
                            onClick={() => onAction(type, p)}
                        >
                            <Icon size={16} />
                        </button>
                    ))}
                </div>
            </td>
        </tr>
    );
}
