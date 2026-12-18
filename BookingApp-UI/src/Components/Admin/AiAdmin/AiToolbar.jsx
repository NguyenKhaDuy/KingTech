import React from 'react';
import { Plus, Search } from 'lucide-react';
import { ui, labels } from './aiStyles.js';
export default function AiToolbar({ filter, setFilter, openForm, tab, filtered, busy, loading }) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 className="text-lg font-bold text-slate-800">Danh sách {labels[tab]}</h2>
                <p className="text-xs text-slate-500">{filtered.length} kết quả</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-0 flex-1 sm:w-64">
                    <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        className={`${ui.input} pl-10`}
                        aria-label="Tìm kiếm"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="Tìm kiếm..."
                    />
                </div>
                <button className={ui.primary} disabled={busy || loading} onClick={() => openForm()}>
                    <Plus size={18} /> Thêm {labels[tab]}
                </button>
            </div>
        </div>
    );
}
