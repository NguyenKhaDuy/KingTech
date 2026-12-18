import { Search, RefreshCw, Users, X } from 'lucide-react';
import { ACCOUNT } from './technicianUtils.js';
export default function TechnicianToolbar({
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    loading,
    fetchTechnicians,
    currentPage,
    filtered,
}) {
    return (
        <div className="p-5">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Users size={22} />
                </div>
                <div>
                    <h2 className="font-bold text-slate-900">Danh sách kỹ thuật viên</h2>
                    <p className="text-xs text-slate-500">{filtered.length} kết quả trên trang hiện tại</p>
                </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
                <div className="relative min-w-0 flex-1 basis-64">
                    <Search size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-10 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                        placeholder="Tìm thợ, email, SĐT, nhân viên..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                        <button
                            aria-label="Xóa tìm kiếm"
                            onClick={() => setQuery('')}
                            className="absolute right-3 top-3 text-slate-400"
                        >
                            <X size={17} />
                        </button>
                    )}
                </div>
                <select
                    aria-label="Lọc trạng thái tài khoản"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white p-2.5 text-sm text-slate-700"
                >
                    <option value="ALL">Tất cả tài khoản</option>
                    {Object.keys(ACCOUNT).map((code) => (
                        <option key={code} value={code}>
                            {ACCOUNT[code]?.[0] || code}
                        </option>
                    ))}
                </select>
                <button
                    disabled={loading}
                    onClick={() => fetchTechnicians(currentPage)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-orange-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Làm mới
                </button>
            </div>
            <p className="mt-3 text-xs text-slate-400">Tìm kiếm, lọc và thống kê trên trang hiện tại.</p>
        </div>
    );
}
