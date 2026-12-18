import React from 'react';
import { Pencil, Trash2, Image } from 'lucide-react';
export default function ServiceRow({ item, index, page, openEdit, openDeleteConfirm, busy }) {
    return (
        <tr className="hover:bg-slate-50">
            <td className="px-4 py-4 text-slate-500">{page * 5 + index + 1}</td>
            <td className="px-4 py-4">
                {item.icon ? (
                    <img
                        alt={item.nameService}
                        src={item.icon.startsWith('data:') ? item.icon : `data:image/png;base64,${item.icon}`}
                        className="h-14 w-14 rounded-xl border object-cover"
                    />
                ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                        <Image size={22} />
                    </div>
                )}
            </td>
            <td className="px-4 py-4">
                <p className="font-semibold text-slate-900">{item.nameService}</p>
                <p className="mt-1 break-all text-xs text-slate-400">{item.id_service}</p>
            </td>
            <td className="px-4 py-4 text-slate-600">{item.created_at || '—'}</td>
            <td className="px-4 py-4">
                <div className="flex justify-center gap-2">
                    <button
                        disabled={busy}
                        aria-label="Chỉnh sửa"
                        onClick={() => openEdit(item)}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600"
                    >
                        <Pencil size={17} />
                    </button>
                    <button
                        disabled={busy}
                        aria-label="Xóa"
                        onClick={() => openDeleteConfirm(item.id_service)}
                        className="rounded-lg bg-red-50 p-2 text-red-600"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
