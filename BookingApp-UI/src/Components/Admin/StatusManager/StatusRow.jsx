import React from 'react';
import { Pencil, Trash2, ListChecks } from 'lucide-react';
export default function StatusRow({ item, index, page, openEdit, openDeleteConfirm, busy }) {
    return (
        <tr className="hover:bg-slate-50">
            <td className="break-all px-4 py-4 text-xs text-slate-500">{item.id_status}</td>
            <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-orange-50 p-2 text-orange-500">
                        <ListChecks size={18} />
                    </span>
                    <p className="font-semibold text-slate-900">{item.nameStatus}</p>
                </div>
            </td>
            <td className="max-w-xs break-words px-4 py-4 text-slate-600">{item.description || '—'}</td>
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
                        onClick={() => openDeleteConfirm(item.id_status)}
                        className="rounded-lg bg-red-50 p-2 text-red-600"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
