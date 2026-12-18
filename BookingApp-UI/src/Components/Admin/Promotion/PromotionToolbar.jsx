import React from 'react';
import { Search, X } from 'lucide-react';
import { input, statuses } from './promotionUtils';
export default function PromotionToolbar({ filtered, search, setSearch, filter, setFilter, options }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5">
            <div>
                <h2 className="font-bold text-slate-900">Danh sách khuyến mãi</h2>
                <p className="text-xs text-slate-500">{filtered.length} kết quả trên trang hiện tại</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        aria-label="Tìm khuyến mãi"
                        className={input + ' pl-9 pr-9'}
                        placeholder="Tìm khuyến mãi, nhân viên..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {search && (
                        <button
                            aria-label="Xóa tìm kiếm"
                            className="absolute right-3 top-3"
                            onClick={() => setSearch('')}
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                <select
                    aria-label="Trạng thái"
                    className={input + ' !w-auto'}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    {options.map((s) => (
                        <option key={s} value={s}>
                            {statuses[s] || s}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
