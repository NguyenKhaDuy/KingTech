import { Users, Search, X } from 'lucide-react';
import { STATUS } from './customerUtils.js';

export default function CustomerToolbar({
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    statuses,
    loading,
    error,
    filtered,
}) {
    return (
        <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Users size={22} />
                </div>
                <div>
                    <h2 className="font-bold text-slate-900">Danh sách khách hàng</h2>
                    <p className="text-xs text-slate-500">
                        {loading || error ? '—' : filtered.length} kết quả trên trang hiện tại
                    </p>
                </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-2">
                <div className="relative min-w-0 flex-1 basis-48">
                    <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        aria-label="Tìm khách hàng"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Tìm tên, email, số điện thoại..."
                        className="w-full min-w-0 rounded-xl border border-slate-200 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                    />
                    {query && (
                        <button
                            aria-label="Xóa tìm kiếm"
                            onClick={() => setQuery('')}
                            className="absolute right-3 top-3 text-slate-400"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                <select
                    aria-label="Lọc trạng thái"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600"
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    {statuses.map((s) => (
                        <option key={s} value={s}>
                            {STATUS[s].label}
                        </option>
                    ))}
                </select>
            </div>
            <p className="mt-2 text-xs text-slate-400">Tìm kiếm và lọc trên trang hiện tại.</p>
        </div>
    );
}
