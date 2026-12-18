import React from 'react';
import { Shield, Pencil, Trash2 } from 'lucide-react';
export default function RoleRow({ item, openEdit, openDeleteConfirm, busy }) {
    return (
        <tr className="hover:bg-slate-50">
            <td className="break-all px-5 py-4 text-xs text-slate-500">{item.id_role}</td>
            <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-2 text-orange-600">
                        <Shield size={19} />
                    </div>
                    <span className="break-all font-semibold text-slate-800">{item.role_name}</span>
                </div>
            </td>
            <td className="px-5 py-4 text-slate-600">{item.created_at || '—'}</td>
            <td className="px-5 py-4">
                <div className="flex justify-center gap-2">
                    <button
                        disabled={busy}
                        onClick={() => openEdit(item)}
                        title="Chỉnh sửa"
                        aria-label="Chỉnh sửa"
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                    >
                        <Pencil size={17} />
                    </button>
                    <button
                        disabled={busy}
                        onClick={() => openDeleteConfirm(item.id_role)}
                        title="Xóa"
                        aria-label="Xóa"
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
