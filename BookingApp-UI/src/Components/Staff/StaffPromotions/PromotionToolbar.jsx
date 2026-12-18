import React from 'react';
import { Search } from 'lucide-react';
import { statusLabels } from './promotionUtils';
export default function PromotionToolbar({ search, setSearch, status, setStatus, filtered }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
            <div>
                <h2 className="font-bold text-slate-900">Danh sách khuyến mãi</h2>
                <p className="mt-1 text-xs text-slate-500">{filtered.length} kết quả trên trang hiện tại</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        aria-label="Tìm khuyến mãi"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm tên, mã khuyến mãi..."
                        className="w-60 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-400"
                    />
                </div>
                <select
                    aria-label="Lọc trạng thái"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-sm outline-none focus:border-orange-400"
                >
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(statusLabels).map(([k, v]) => (
                        <option key={k} value={k}>
                            {v}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
