import React from 'react';
import { Eye, Edit3, Bell } from 'lucide-react';
import NotificationTypeBadge from './NotificationTypeBadge.jsx';
export default function NotificationRow({ item, selectNotification, setDetail, openEdit, loading, form }) {
    return (
        <tr
            className={`border-t border-slate-100 hover:bg-orange-50/50 ${form.id_notifi === item.id_notify ? 'bg-orange-50' : ''}`}
        >
            <td className="p-4">
                <button
                    disabled={loading}
                    onClick={() => selectNotification(item)}
                    className="flex items-center gap-3 text-left font-semibold text-slate-800"
                >
                    <span className="rounded-lg bg-orange-50 p-2 text-orange-600">
                        <Bell size={18} />
                    </span>
                    <span className="break-words">
                        {item.title}
                        {form.id_notifi === item.id_notify && (
                            <span className="block text-xs text-orange-600">Đang chọn</span>
                        )}
                    </span>
                </button>
            </td>
            <td className="max-w-[260px] p-4">
                <p className="line-clamp-2 break-words text-slate-600">{item.message}</p>
            </td>
            <td className="p-4">
                <NotificationTypeBadge t={item.type} />
            </td>
            <td className="max-w-[180px] p-4">
                <p className="font-medium">{item.staffName || '—'}</p>
                <p className="break-all text-xs text-slate-400">{item.idStaff || '—'}</p>
            </td>
            <td className="p-4 text-slate-600">{item.created_at || '—'}</td>
            <td className="p-4">
                <div className="flex justify-center gap-2">
                    {[
                        [Eye, 'Xem chi tiết', () => setDetail(item), 'bg-orange-50 text-orange-600'],
                        [Edit3, 'Chỉnh sửa', () => openEdit(item), 'bg-blue-50 text-blue-600'],
                    ].map(([Icon, label, action, color]) => (
                        <button
                            key={label}
                            disabled={loading}
                            title={label}
                            aria-label={label}
                            onClick={action}
                            className={`rounded-lg p-2 ${color}`}
                        >
                            <Icon size={17} />
                        </button>
                    ))}
                </div>
            </td>
        </tr>
    );
}
