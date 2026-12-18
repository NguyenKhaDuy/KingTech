import React from 'react';
import { Search } from 'lucide-react';
export default function LocationToolbar({ search, setSearch, filtered }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:max-w-md">
                <Search size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                    aria-label="Tìm vị trí"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm tỉnh, huyện, xã, nhân viên..."
                    className="w-full rounded-xl border py-2.5 pl-10 pr-3 outline-none focus:border-orange-500"
                />
            </div>
            <span className="text-xs text-slate-500">{filtered.length} kết quả trên trang hiện tại</span>
        </div>
    );
}
