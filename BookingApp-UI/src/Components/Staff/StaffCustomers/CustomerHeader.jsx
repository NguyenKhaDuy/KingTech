import { Users, RefreshCw, ChevronRight } from 'lucide-react';

export default function CustomerHeader({ loading, setRefresh }) {
    return (
        <header className="mb-6">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400">
                <span>KingTech / Nhân viên</span>
                <ChevronRight size={13} />
                <span>Người dùng</span>
                <ChevronRight size={13} />
                <span className="text-orange-600">Khách hàng</span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <Users size={27} strokeWidth={1.8} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Quản lý khách hàng
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Tra cứu hồ sơ và trạng thái tài khoản khách hàng KingTech.
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    disabled={loading}
                    onClick={() => setRefresh((v) => v + 1)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
            </div>
        </header>
    );
}
