import React from 'react';
import { Search, X } from 'lucide-react';
export default function LocationSearch({ search, setSearch, filtered }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
                <h3 className="font-bold text-slate-800">Danh sách vị trí</h3>
                <p className="text-sm text-slate-500">{filtered.length} vị trí phù hợp trên trang</p>
            </div>
            <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:w-80">
                <Search size={18} className="text-slate-400" />
                <input
                    aria-label="Tìm vị trí"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Tìm địa chỉ, nhân viên..."
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
                {search && (
                    <button onClick={() => setSearch('')} aria-label="Xóa tìm kiếm">
                        <X size={16} />
                    </button>
                )}
            </div>
        </div>
    );
}
