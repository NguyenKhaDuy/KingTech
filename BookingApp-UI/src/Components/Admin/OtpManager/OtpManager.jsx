import React from 'react';
import useOtpManager from './useOtpManager';
import OtpHeader from './OtpHeader';
import OtpTable from './OtpTable';
import OtpPagination from './OtpPagination';
import DeleteOtpModal from './DeleteOtpModal';
import { Search, KeyRound, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
export default function OtpManager() {
    const state = useOtpManager();
    return (
        <div className="min-h-screen space-y-5 bg-slate-50 p-4 md:p-6">
            <OtpHeader {...state} />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    ['OTP trên trang', state.list.length, KeyRound],
                    ['Còn hiệu lực', state.list.filter((x) => x.status === 'VALID').length, ShieldCheck],
                    ['Đã sử dụng', state.list.filter((x) => x.status === 'USED').length, CheckCircle2],
                    ['Hết hạn', state.list.filter((x) => x.status === 'EXPIRED').length, Clock],
                ].map(([label, value, Icon]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                            <Icon size={20} />
                        </div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-1 text-3xl font-bold text-slate-800">
                            {state.loading || state.error ? '—' : value}
                        </p>
                    </div>
                ))}
            </div>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                        <h3 className="font-semibold text-slate-800">Danh sách OTP</h3>
                        <p className="text-xs text-slate-500">{state.filtered.length} kết quả trên trang hiện tại</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-2 rounded-xl border bg-slate-50 px-3">
                            <Search size={16} className="text-slate-400" />
                            <input
                                className="min-w-0 bg-transparent py-2 text-sm outline-none"
                                placeholder="Tên, email, SĐT, ID..."
                                value={state.search}
                                onChange={(e) => state.setSearch(e.target.value)}
                            />
                        </div>
                        <select
                            className="rounded-xl border bg-slate-50 px-3 py-2 text-sm"
                            value={state.statusFilter}
                            onChange={(e) => state.setStatusFilter(e.target.value)}
                        >
                            <option value="">Tất cả trạng thái</option>
                            <option value="VALID">Còn hiệu lực</option>
                            <option value="USED">Đã sử dụng</option>
                            <option value="EXPIRED">Hết hạn</option>
                        </select>
                    </div>
                </div>
                <OtpTable {...state} />
                <OtpPagination {...state} />
            </section>
            {state.confirmDelete && <DeleteOtpModal {...state} />}
        </div>
    );
}
