import React from 'react';
import { Layers, Edit3, Trash2 } from 'lucide-react';
export default function LevelRow({ lv, handleEdit, setConfirmDeleteId, loading }) {
    return (
        <tr className="transition hover:bg-slate-50">
            <td className="max-w-[220px] break-all px-5 py-4 font-mono text-xs text-slate-500">{lv.id_level}</td>
            <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-orange-50 p-2 text-orange-600">
                        <Layers size={18} />
                    </span>
                    <span className="font-semibold text-slate-800">{lv.level}</span>
                </div>
            </td>
            <td className="max-w-xs whitespace-pre-wrap break-words px-5 py-4 text-slate-600">
                {lv.description || 'Chưa có mô tả'}
            </td>
            <td className="px-5 py-4 text-slate-500">{lv.created_at || '—'}</td>
            <td className="px-5 py-4 text-slate-500">{lv.updated_at || '—'}</td>
            <td className="px-5 py-4">
                <div className="flex justify-center gap-2">
                    <button
                        disabled={loading}
                        title="Chỉnh sửa"
                        aria-label="Chỉnh sửa"
                        onClick={() => handleEdit(lv)}
                        className="rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100 disabled:opacity-50"
                    >
                        <Edit3 size={17} />
                    </button>
                    <button
                        disabled={loading}
                        title="Xóa"
                        aria-label="Xóa"
                        onClick={() => setConfirmDeleteId(lv.id_level)}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                        <Trash2 size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
