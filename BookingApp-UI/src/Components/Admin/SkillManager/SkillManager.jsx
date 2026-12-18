import React from 'react';
import { Wrench, Search, Layers } from 'lucide-react';
import useSkillManager from './useSkillManager';
import SkillHeader from './SkillHeader';
import SkillTable from './SkillTable';
import SkillPagination from './SkillPagination';
import SkillFormModal from './SkillFormModal';
import DeleteSkillModal from './DeleteSkillModal';
export default function SkillManager() {
    const s = useSkillManager();
    return (
        <main className="min-h-screen min-w-0 space-y-6 bg-slate-50 p-4 md:p-6">
            <SkillHeader {...s} />
            <div className="grid gap-3 sm:grid-cols-3">
                {[
                    ['Kỹ năng trên trang', s.skills.length, Wrench],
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
                        <h2 className="font-semibold text-slate-900">Danh sách kỹ năng</h2>
                        <p className="text-xs text-slate-500">Tìm kiếm trên trang hiện tại</p>
                    </div>
                    <div className="relative">
                        <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                        <input
                            aria-label="Tìm kỹ năng"
                            value={s.search}
                            onChange={(e) => s.setSearch(e.target.value)}
                            placeholder="Tìm tên hoặc ID kỹ năng..."
                            className="rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-orange-500"
                        />
                    </div>
                </div>
                <SkillTable {...s} />
                <SkillPagination {...s} />
            </section>
            {s.modalOpen && <SkillFormModal {...s} />}
            {s.confirmOpen && <DeleteSkillModal {...s} />}
        </main>
    );
}
