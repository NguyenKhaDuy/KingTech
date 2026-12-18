import { Eye, ShieldCheck, Trash2 } from 'lucide-react';
import { imageSrc, avatarDefault, display, statusStyle, statusText, accountOf } from './technicianUtils.js';
import AccountBadge from './AccountBadge.jsx';

export default function TechnicianRow({ t, openDetail, openStatusModal, setTechnicianDelete, setShowDeleteModal }) {
    return (
        <tr key={t.id_user} className="transition-colors hover:bg-orange-50/40">
            <td className="p-3">
                <div className="flex items-center gap-2">
                    <img
                        src={imageSrc(t.avatarBase64)}
                        onError={(e) => {
                            if (e.currentTarget.getAttribute('src') !== avatarDefault) e.currentTarget.src = avatarDefault;
                        }}
                        alt="Avatar"
                        className="h-11 w-11 shrink-0 rounded-xl border border-slate-200 object-cover"
                    />
                    <div className="min-w-0">
                        <p className="break-words font-semibold text-slate-800">{display(t.full_name)}</p>
                        <p title={t.id_user} className="truncate text-xs text-slate-400">
                            {t.id_user}
                        </p>
                    </div>
                </div>
            </td>
            <td className="p-3">
                <p className="break-all text-slate-700">{display(t.email)}</p>
                <p className="mt-1 break-words text-xs text-slate-500">{display(t.phone_number)}</p>
            </td>
            <td className="p-3">
                <span
                    className={`inline-block max-w-full break-words rounded-lg px-2 py-1 text-xs ${statusStyle(t.status_technician)}`}
                >
                    {statusText(t.status_technician)}
                </span>
            </td>
            <td className="p-3">
                <AccountBadge value={accountOf(t)} />
            </td>
            <td className="min-w-0 p-3">
                <p className="break-words font-medium text-slate-800">{t.staffName || 'Chưa có thông tin'}</p>
                <p title={t.staffId || ''} className="mt-1 truncate text-xs text-slate-500">
                    {t.staffId ? `ID: ${t.staffId}` : '—'}
                </p>
            </td>
            <td className="p-2">
                <div className="flex flex-wrap justify-center gap-1">
                    <button
                        title="Xem chi tiết"
                        aria-label="Xem chi tiết"
                        onClick={() => openDetail(t)}
                        className="rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100"
                    >
                        <Eye size={16} />
                    </button>
                    <button
                        title="Cập nhật trạng thái tài khoản"
                        aria-label="Cập nhật trạng thái tài khoản"
                        onClick={() => openStatusModal(t)}
                        className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                    >
                        <ShieldCheck size={16} />
                    </button>
                    <button
                        title="Xóa"
                        aria-label="Xóa"
                        onClick={() => {
                            setTechnicianDelete(t);
                            setShowDeleteModal(true);
                        }}
                        className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
