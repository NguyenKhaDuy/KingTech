import React from 'react';
import { CalendarDays, Filter, LineChart, BarChart3 } from 'lucide-react';
export default function StatisticFilters({
    year,
    setYear,
    years,
    statusId,
    setStatusId,
    loadingStatus,
    statusList,
    tab,
    setTab,
}) {
    const selectClass =
        'h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100 disabled:opacity-50';
    return (
        <div className="mb-5 flex flex-wrap items-end gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <label className="min-w-[120px] flex-1 sm:flex-none">
                <span className="mb-2 block text-xs font-semibold text-slate-600">Năm thống kê</span>
                <div className="relative">
                    <CalendarDays size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
                    <select value={year} onChange={(e) => setYear(Number(e.target.value))} className={selectClass}>
                        {years.map((y) => (
                            <option key={y} value={y}>
                                {y}
                            </option>
                        ))}
                    </select>
                </div>
            </label>
            <label className="min-w-[180px] flex-1">
                <span className="mb-2 block text-xs font-semibold text-slate-600">Trạng thái đơn hàng</span>
                <div className="relative">
                    <Filter size={16} className="pointer-events-none absolute left-3 top-3 text-slate-400" />
                    <select
                        value={statusId}
                        onChange={(e) => setStatusId(e.target.value)}
                        disabled={loadingStatus || !statusList.length}
                        className={selectClass}
                    >
                        {loadingStatus ? (
                            <option value="">Đang tải...</option>
                        ) : !statusList.length ? (
                            <option value="">Không có trạng thái</option>
                        ) : (
                            statusList.map((item) => (
                                <option key={item.id_status} value={item.id_status}>
                                    {item.nameStatus}
                                </option>
                            ))
                        )}
                    </select>
                </div>
            </label>
            <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
                {[
                    { key: 'MONTH', label: 'Theo tháng', icon: LineChart },
                    { key: 'SERVICE', label: 'Theo dịch vụ', icon: BarChart3 },
                ].map(({ key, label, icon: Icon }) => (
                    <button
                        type="button"
                        key={key}
                        aria-pressed={tab === key}
                        onClick={() => setTab(key)}
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${tab === key ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600 hover:bg-orange-50 hover:text-orange-600'}`}
                    >
                        <Icon size={16} />
                        {label}
                    </button>
                ))}
            </div>
        </div>
    );
}
