import React from 'react';
import { ListChecks, Search, Layers } from 'lucide-react';
import useStatusManager from './useStatusManager';
import StatusHeader from './StatusHeader';
import StatusTable from './StatusTable';
import StatusPagination from './StatusPagination';
import StatusFormModal from './StatusFormModal';
import DeleteStatusModal from './DeleteStatusModal';
export default function StatusManager() {
    const s = useStatusManager();
    return (
        <main className="min-h-screen min-w-0 space-y-6 bg-slate-50 p-4 md:p-6">
            <StatusHeader {...s} />
            <div className="grid gap-3 sm:grid-cols-3">
                {[
                    ['Trạng thái trên trang', s.statuses.length, ListChecks],
                    ['Kết quả tìm kiếm', s.filtered.length, Search],
                    ['Tổng số trang', s.totalPages, Layers],
                ].map(([label, value, Icon]) => (
                    <div
                        key={label}
                        className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                            <Icon size={22} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">{label}</p>
                            <p className="text-2xl font-bold text-slate-900">{s.loading || s.error ? '—' : value}</p>
                        </div>
                    </div>
                ))}
            </div>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
                    <div>
                        <h2 className="font-semibold text-slate-900">Danh sách trạng thái</h2>
                        <p className="text-xs text-slate-500">Tìm kiếm trên trang hiện tại</p>
                    </div>
                    <div className="relative">
                        <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                        <input
                            aria-label="Tìm trạng thái"
                            value={s.search}
                            onChange={(e) => s.setSearch(e.target.value)}
                            placeholder="Tìm tên, ID hoặc mô tả..."
                            className="rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                </div>
                <StatusTable {...s} />
                <StatusPagination {...s} />
            </section>
            {s.modalOpen && <StatusFormModal {...s} />}
            {s.confirmOpen && <DeleteStatusModal {...s} />}
        </main>
    );
}
