import React from 'react';
import { CreditCard, Edit3, Trash2 } from 'lucide-react';
export default function PaymentMethodRow({ item, openEdit, openDeleteConfirm }) {
    const src = item.iconBase64
        ? item.iconBase64.startsWith('data:')
            ? item.iconBase64
            : `data:image/png;base64,${item.iconBase64}`
        : null;
    return (
        <tr className="border-b border-slate-100 hover:bg-orange-50/40">
            <td className="max-w-[220px] break-all px-5 py-4 font-mono text-xs text-slate-500">{item.id_method}</td>
            <td className="px-5 py-4 font-semibold text-slate-800">{item.name_method}</td>
            <td className="px-5 py-4">
                <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium">{item.code || '—'}</span>
            </td>
            <td className="px-5 py-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border bg-white p-1">
                    {src ? (
                        <img src={src} alt="Icon thanh toán" className="h-full w-full object-contain" />
                    ) : (
                        <CreditCard className="text-slate-400" />
                    )}
                </div>
            </td>
            <td className="px-5 py-4">
                <div className="flex justify-center gap-2">
                    <button
                        title="Chỉnh sửa"
                        aria-label="Chỉnh sửa"
                        onClick={() => openEdit(item)}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                    >
                        <Edit3 size={17} />
                    </button>
                    <button
                        title="Xóa"
                        aria-label="Xóa"
                        onClick={() => openDeleteConfirm(item.id_method)}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
