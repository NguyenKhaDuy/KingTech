import React from 'react';
import { UserRound } from 'lucide-react';
export default function StaffInfo({ item }) {
    return (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <UserRound size={16} className="mt-0.5 shrink-0 text-orange-500" />
            <div className="min-w-0 break-words text-xs text-slate-500">
                Nhân viên: <strong className="text-slate-700">{item.staffName || 'Chưa có thông tin'}</strong>
                <p className="mt-1 break-all">ID: {item.idStaff || 'Chưa có thông tin'}</p>
            </div>
        </div>
    );
}
