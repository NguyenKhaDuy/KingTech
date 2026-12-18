import React from 'react';
import { ChartNoAxesCombined, RefreshCw } from 'lucide-react';
export default function RevenueHeader({ loading, refresh }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <ChartNoAxesCombined size={25} />
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                        KingTech / Thống kê
                    </p>
                    <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                        Thống kê doanh thu và công nợ
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Theo dõi doanh thu, hóa đơn, công nợ, voucher và doanh thu thực tế.
                    </p>
                </div>
            </div>
            <button
                type="button"
                disabled={loading}
                onClick={refresh}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
        </div>
    );
}
