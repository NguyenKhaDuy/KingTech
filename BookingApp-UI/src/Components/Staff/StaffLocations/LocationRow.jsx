import React from 'react';
import { Eye, Pencil, MapPin } from 'lucide-react';
export default function LocationRow({ row, index, openDetail }) {
    return (
        <tr className="border-t border-slate-100 hover:bg-slate-50">
            <td className="p-4 text-slate-500">{index + 1}</td>
            <td className="p-4 font-semibold text-slate-800">
                <span className="flex items-center gap-2">
                    <MapPin size={16} className="text-orange-500" />
                    {row.conscious || '—'}
                </span>
            </td>
            <td className="p-4">{row.district || '—'}</td>
            <td className="p-4">{row.ward || '—'}</td>
            <td className="p-4">{row.staffName || '—'}</td>
            <td className="whitespace-nowrap p-4 text-xs">{row.created_at || '—'}</td>
            <td className="p-4">
                <div className="flex gap-2">
                    <button
                        title="Chi tiết"
                        aria-label="Chi tiết"
                        onClick={() => openDetail(row)}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600"
                    >
                        <Eye size={17} />
                    </button>
                    <button
                        title="Cập nhật"
                        aria-label="Cập nhật"
                        onClick={() => openDetail(row, 'edit')}
                        className="rounded-lg bg-orange-50 p-2 text-orange-600"
                    >
                        <Pencil size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
