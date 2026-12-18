import React from 'react';
import { Search, X } from 'lucide-react';
import { input, statuses } from './voucherUtils';
export default function VoucherToolbar({
    search,
    setSearch,
    filter,
    setFilter,
    statusLoading,
    statusError,
    statusOptions,
    filtered,
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div>
                <h2 className="font-bold">Danh sách voucher</h2>
                <p className="text-xs text-slate-500">{filtered.length} voucher trên trang hiện tại</p>
            </div>
            <div className="flex flex-wrap gap-2">
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        className={`${input} pl-9 pr-9`}
                        placeholder="Tìm mã, khuyến mãi, nhân viên"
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
                    disabled={statusLoading || !!statusError}
                    className={`${input} w-auto`}
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    {statusOptions.map((k) => (
                        <option key={k} value={k}>
                            {statuses[k]?.[0] || k}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}
