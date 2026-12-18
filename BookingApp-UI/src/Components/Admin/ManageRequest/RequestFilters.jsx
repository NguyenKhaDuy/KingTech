import React from 'react';
import { Search, X } from 'lucide-react';
import { statuses } from './RequestStatusBadge.jsx';
export default function RequestFilters({
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    filteredRequests,
    requests,
}) {
    const keys = [...new Set([...Object.keys(statuses), ...requests.map((r) => r.status_code).filter(Boolean)])];
    return (
        <div className="space-y-4 p-5">
            <div>
                <h3 className="font-bold text-slate-800">Danh sách yêu cầu</h3>
                <p className="text-xs text-slate-500">{filteredRequests.length} yêu cầu phù hợp trên trang</p>
            </div>
            <div className="flex flex-wrap gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                    <Search size={18} className="text-slate-400" />
                    <input
                        aria-label="Tìm yêu cầu"
                        className="w-full min-w-0 text-sm outline-none"
                        placeholder="Tìm mã, khách hàng, dịch vụ, kỹ thuật viên..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button aria-label="Xóa tìm kiếm" onClick={() => setSearch('')}>
                            <X size={16} />
                        </button>
                    )}
                </div>
                <select
                    aria-label="Trạng thái"
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">Tất cả trạng thái</option>
                    {keys.map((k) => (
                        <option key={k} value={k}>
                            {statuses[k]?.[0] || k}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
