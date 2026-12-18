import React from 'react';
import { Edit3, Trash2, Bell } from 'lucide-react';
export default function NotificationTypeRow({ item, openEdit, setConfirmDelete, loading }) {
    const color =
        {
            INFO: 'bg-blue-50 text-blue-700',
            WARNING: 'bg-amber-50 text-amber-700',
            ERROR: 'bg-red-50 text-red-700',
            SUCCESS: 'bg-emerald-50 text-emerald-700',
        }[String(item.type).toUpperCase()] || 'bg-slate-100 text-slate-700';
    return (
        <tr className="border-t border-slate-100 hover:bg-slate-50">
            <td className="px-5 py-4">
                <span
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${color}`}
                >
                    <Bell size={14} />
                    {item.type || '—'}
                </span>
            </td>
            <td className="max-w-md whitespace-pre-wrap break-words px-5 py-4 text-slate-600">
                {item.description || '—'}
            </td>
            <td className="whitespace-nowrap px-5 py-4 text-slate-500">{item.created_at || '—'}</td>
            <td className="px-5 py-4">
                <div className="flex justify-center gap-2">
                    <button
                        disabled={loading}
                        aria-label="Chỉnh sửa"
                        title="Chỉnh sửa"
                        onClick={() => openEdit(item)}
                        className="rounded-lg bg-blue-50 p-2.5 text-blue-600 hover:bg-blue-100 disabled:opacity-50"
                    >
                        <Edit3 size={17} />
                    </button>
                    <button
                        disabled={loading}
                        aria-label="Xóa"
                        title="Xóa"
                        onClick={() => setConfirmDelete({ open: true, id: item.id })}
                        className="rounded-lg bg-red-50 p-2.5 text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
