import React from 'react';
import { Eye, UserRound } from 'lucide-react';
import { hasReply } from './feedbackUtils';
import FeedbackStatusBadge from './FeedbackStatusBadge';
export default function FeedbackRow({ r, openDetail }) {
    return (
        <tr className="border-b border-slate-100 text-slate-600 hover:bg-slate-50">
            <td className="max-w-[180px] break-all px-4 py-4 font-mono text-xs">{r.id_feedback}</td>
            <td className="max-w-[180px] break-all px-4 py-4 font-mono text-xs">{r.id_request || '—'}</td>
            <td className="px-4 py-4">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                    <span className="rounded-lg bg-orange-50 p-2 text-orange-600">
                        <UserRound size={17} />
                    </span>
                    {r.name_customer || '—'}
                </div>
            </td>
            <td className="px-4 py-4">{r.name_techinician || '—'}</td>
            <td className="px-4 py-4">
                <FeedbackStatusBadge item={r} />
            </td>
            <td className="px-4 py-4">{hasReply(r) ? r.fullNameStaff || 'Chưa có tên nhân viên' : '—'}</td>
            <td className="px-4 py-4">
                <button
                    onClick={() => openDetail(r.id_feedback)}
                    className="flex items-center gap-2 rounded-lg bg-orange-50 px-3 py-2 font-medium text-orange-600 hover:bg-orange-100"
                >
                    <Eye size={16} /> Xem
                </button>
            </td>
        </tr>
    );
}
