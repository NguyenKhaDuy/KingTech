import { Users, UserPlus } from 'lucide-react';
export default function StaffHeader({ setModal }) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-orange-500"><Users size={26} /></div>
                <div className="min-w-0">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-orange-500">KingTech / Quản trị</p>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">Quản lý nhân viên</h1>
                    <p className="mt-1 text-sm text-slate-500">Quản lý hồ sơ, tài khoản và thông tin công việc của nhân viên.</p>
                </div>
            </div>
            <button type="button" onClick={() => setModal('add')} className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"><UserPlus size={18} /> Thêm nhân viên</button>
        </div>
    );
}
