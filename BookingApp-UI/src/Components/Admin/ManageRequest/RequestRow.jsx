import React from 'react';
import { Eye, UserRound } from 'lucide-react';
import RequestStatusBadge from './RequestStatusBadge.jsx';
import { formatTime } from '../../../utils/formatDate';
export default function RequestRow({ r, setDetail, setOpen }) {
    return (
        <tr className="border-b border-slate-100 text-slate-600 hover:bg-slate-50">
            <td className="max-w-[190px] break-all px-4 py-4 text-xs">{r.id_request}</td>
            <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                    <div className="rounded-lg bg-orange-50 p-2 text-orange-600">
                        <UserRound size={17} />
                    </div>
                    <div>
                        <p className="font-semibold text-slate-800">{r.customer?.full_name || '—'}</p>
                        <p className="text-xs">{r.customer?.phone_number || '—'}</p>
                    </div>
                </div>
            </td>
            <td className="px-4 py-4">{r.name_service || '—'}</td>
            <td className="px-4 py-4">
                <p>{r.scheduled_date || '—'}</p>
                <p className="text-xs">{r.scheduled_time ? formatTime(r.scheduled_time) : '—'}</p>
            </td>
            <td className="px-4 py-4">{r.technicicanDTO?.full_name || 'Chưa gán'}</td>
            <td className="px-4 py-4">
                <RequestStatusBadge status={r.status_code} />
            </td>
            <td className="px-4 py-4 text-center">
                <button
                    onClick={() => {
                        setDetail(r);
                        setOpen(true);
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-2 font-medium text-orange-600 hover:bg-orange-100"
                >
                    <Eye size={16} /> Chi tiết
                </button>
            </td>
        </tr>
    );
}
