import React from 'react';
import { LogOut, Loader2, ShieldCheck } from 'lucide-react';

export default function SidebarLogout({ open, handleLogout, loggingOut }) {
    return (
        <div className="shrink-0 space-y-3 border-t border-slate-100 p-3">
            {open && <div className="flex items-center gap-3 px-1 py-2">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500"><ShieldCheck size={18} /></div>
                <div className="min-w-0"><p className="truncate text-xs font-semibold text-slate-800">Staff Workspace</p><p className="truncate text-[10px] text-slate-400">KingTech Management</p></div>
            </div>}
            <button type="button" disabled={loggingOut} onClick={handleLogout} title="Đăng xuất" aria-label="Đăng xuất" className={`flex min-h-[44px] w-full items-center rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50 ${open ? 'gap-3 px-4' : 'justify-center'}`}>
                {loggingOut ? <Loader2 size={20} className="shrink-0 animate-spin" /> : <LogOut size={20} className="shrink-0" />}
                {open && <span>{loggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>}
            </button>
        </div>
    );
}
