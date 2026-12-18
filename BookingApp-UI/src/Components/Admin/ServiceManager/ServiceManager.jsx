import React from 'react';
import { Grid2X2, Search, Layers } from 'lucide-react';
import useServiceManager from './useServiceManager';
import ServiceHeader from './ServiceHeader';
import ServiceTable from './ServiceTable';
import ServicePagination from './ServicePagination';
import ServiceFormModal from './ServiceFormModal';
import DeleteServiceModal from './DeleteServiceModal';
export default function ServiceManager() {
    const s = useServiceManager();
    return (
        <main className="min-h-screen min-w-0 space-y-6 bg-slate-50 p-4 md:p-6">
            <ServiceHeader {...s} />
            <div className="grid gap-3 sm:grid-cols-3">
                {[
                    ['Dịch vụ trên trang', s.services.length, Grid2X2],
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
                        <h2 className="font-semibold text-slate-900">Danh sách dịch vụ</h2>
                        <p className="text-xs text-slate-500">Tìm kiếm trên trang hiện tại</p>
                    </div>
                    <div className="relative">
                        <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                        <input
                            aria-label="Tìm dịch vụ"
                            value={s.search}
                            onChange={(e) => s.setSearch(e.target.value)}
                            placeholder="Tìm tên hoặc ID dịch vụ..."
                            className="rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                </div>
                <ServiceTable {...s} />
                <ServicePagination {...s} />
            </section>
            {s.modalOpen && <ServiceFormModal {...s} />}
            {s.confirmOpen && <DeleteServiceModal {...s} />}
        </main>
    );
}
