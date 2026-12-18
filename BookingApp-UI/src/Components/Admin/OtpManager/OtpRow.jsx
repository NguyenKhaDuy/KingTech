import React from 'react';
import OtpUserInfo from './OtpUserInfo';
import OtpStatusBadge from './OtpStatusBadge';
export default function OtpRow({ item, selectedKeys, toggleSelectOne, deleting }) {
    const checked = selectedKeys.includes(item.rowKey);
    return (
        <tr className={`border-b border-slate-100 ${checked ? 'bg-orange-50' : 'hover:bg-slate-50'}`}>
            <td className="p-4 text-center">
                <input
                    type="checkbox"
                    aria-label="Chọn OTP"
                    checked={checked}
                    disabled={!item.canDelete || deleting}
                    onChange={() => toggleSelectOne(item.rowKey)}
                    className="h-4 w-4 cursor-pointer accent-orange-500 disabled:cursor-not-allowed disabled:opacity-40"
                />
            </td>
            <td className="p-4">
                <OtpUserInfo item={item} />
            </td>
            <td className="p-4">
                <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono font-semibold tracking-widest text-slate-700">
                    {item.otp_code == null ? '—' : '••••••'}
                </span>
                {!item.canDelete && <p className="mt-2 text-xs text-red-600">ID thiếu hoặc trùng</p>}
            </td>
            <td className="p-4">
                <OtpStatusBadge status={item.status} />
            </td>
            <td className="p-4 text-slate-600">{item.expires_at || '—'}</td>
            <td className="p-4 text-slate-600">{item.createdAt || '—'}</td>
        </tr>
    );
}
