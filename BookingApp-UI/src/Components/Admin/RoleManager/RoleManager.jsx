import React from 'react';
import { Shield, Layers, Search, X } from 'lucide-react';
import useRoleManager from './useRoleManager';
import RoleHeader from './RoleHeader';
import RoleTable from './RoleTable';
import RolePagination from './RolePagination';
import RoleFormModal from './RoleFormModal';
import DeleteRoleModal from './DeleteRoleModal';
export default function RoleManager() {
    const state = useRoleManager();
    return (
        <main className="min-h-screen min-w-0 bg-slate-50 p-4 md:p-7">
            <RoleHeader {...state} />
            <div className="mb-6 grid gap-4 sm:grid-cols-3">
                {[
                    ['Vai trò trên trang', state.roles.length, Shield],
                    ['Kết quả tìm kiếm', state.filtered.length, Search],
                    ['Tổng số trang', state.totalPages, Layers],
                ].map(([label, value, Icon]) => (
                    <div
                        key={label}
                        className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                            <Icon size={23} />
                        </div>
                        <div>
                            <p className="text-sm text-slate-500">{label}</p>
                            <p className="text-2xl font-bold text-slate-900">
                                {state.loading || state.error ? '—' : value}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                    <div>
                        <h2 className="font-bold text-slate-900">Danh sách vai trò</h2>
                        <p className="text-xs text-slate-500">Tìm kiếm trên trang hiện tại</p>
                    </div>
                    <div className="relative w-full sm:w-72">
                        <Search size={17} className="absolute left-3 top-3 text-slate-400" />
                        <input
                            aria-label="Tìm vai trò"
                            value={state.search}
                            onChange={(e) => state.setSearch(e.target.value)}
                            placeholder="Tìm tên hoặc ID vai trò..."
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-10 text-sm outline-none focus:border-orange-500"
                        />
                        {state.search && (
                            <button
                                onClick={() => state.setSearch('')}
                                className="absolute right-3 top-3 text-slate-400"
                                aria-label="Xóa tìm kiếm"
                            >
                                <X size={17} />
                            </button>
                        )}
                    </div>
                </div>
                <RoleTable {...state} />
                <RolePagination {...state} />
            </section>
            {state.modalOpen && <RoleFormModal {...state} />}
            {state.confirmOpen && <DeleteRoleModal {...state} />}
        </main>
    );
}
