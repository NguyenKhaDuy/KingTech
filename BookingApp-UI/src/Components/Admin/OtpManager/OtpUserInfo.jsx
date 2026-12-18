import React from 'react';
import { User, Mail, Phone } from 'lucide-react';
export default function OtpUserInfo({ item }) {
    const u = item.userDTO;
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <User size={20} />
            </div>
            <div className="min-w-0">
                <p className="font-semibold text-slate-800">{u?.full_name || 'Không có tên'}</p>
                <p className="flex items-center gap-1 break-all text-xs text-slate-500">
                    <Mail size={12} />
                    {u?.email || 'Không có email'}
                </p>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                    <Phone size={12} />
                    {u?.phone_number || 'Không có SĐT'}
                </p>
            </div>
        </div>
    );
}
