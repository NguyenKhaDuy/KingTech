import { RefreshCw, Plus, Wrench } from 'lucide-react';

export default function TechnicianHeader({ updateLevel, loading, openAdd }) {
    return (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500"><Wrench size={26} /></div>
                <div><p className="mb-1 text-xs font-semibold uppercase tracking-wider text-orange-500">KingTech / Nhân viên</p>
                <h1 className="text-2xl font-bold text-slate-900">Quản lý kỹ thuật viên</h1>
                <p className="mt-1 text-sm text-slate-500">
                    Quản lý hồ sơ, tài khoản và hoạt động của kỹ thuật viên KingTech.
                </p></div>
            </div>
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={updateLevel}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm font-semibold text-orange-600 hover:bg-orange-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} /> Cập nhật cấp độ
                </button>
                <button
                    onClick={openAdd}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                >
                    <Plus size={17} /> Thêm kỹ thuật viên
                </button>
            </div>
        </div>
    );
}
