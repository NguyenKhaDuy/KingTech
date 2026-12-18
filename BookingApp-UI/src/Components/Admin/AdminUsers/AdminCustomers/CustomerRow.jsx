import { Mail, Phone, Eye, ShieldCheck } from 'lucide-react';
import Avatar from './Avatar.jsx';
import StatusBadge from './StatusBadge.jsx';
import { getStatus } from './customerUtils.js';

export default function CustomerRow({ c, openDetail, openStatus }) {
    return (
        <tr key={c.id_user} className="transition-colors hover:bg-orange-50/40">
            <td className="px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                    <Avatar customer={c} />
                    <div className="min-w-0">
                        <p className="break-words font-semibold text-slate-800">{c.full_name || '---'}</p>
                        <p title={c.id_user} className="mt-1 truncate text-xs text-slate-400">
                            {c.id_user}
                        </p>
                    </div>
                </div>
            </td>
            <td className="px-5 py-4">
                <div className="flex items-start gap-1.5 text-slate-600">
                    <Mail size={14} className="mt-0.5 shrink-0 text-slate-400" />
                    <span className="min-w-0 break-all">{c.email || '---'}</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Phone size={13} className="shrink-0 text-slate-400" />
                    <span className="break-all">{c.phone_number || '---'}</span>
                </div>
            </td>
            <td className="px-5 py-4">
                <StatusBadge status={getStatus(c)} />
            </td>
            <td className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        title="Xem chi tiết"
                        aria-label="Xem chi tiết"
                        onClick={() => openDetail(c)}
                        className="rounded-xl border border-orange-100 bg-orange-50 p-2.5 text-orange-600 transition hover:bg-orange-100"
                    >
                        <Eye size={17} />
                    </button>
                    <button
                        title="Cập nhật trạng thái tài khoản"
                        aria-label="Cập nhật trạng thái tài khoản"
                        onClick={() => openStatus(c)}
                        className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 transition hover:border-orange-200 hover:text-orange-600"
                    >
                        <ShieldCheck size={17} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
