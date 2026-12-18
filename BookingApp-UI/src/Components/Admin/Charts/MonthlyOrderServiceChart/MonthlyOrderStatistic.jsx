import React from 'react';
import { BarChart3, CalendarDays, Layers, ClipboardList } from 'lucide-react';
import useMonthlyOrderStatistic from './useMonthlyOrderStatistic.js';
import StatisticFilters from './StatisticFilters.jsx';
import StatisticChart from './StatisticChart.jsx';

export default function MonthlyOrderStatistic() {
    const state = useMonthlyOrderStatistic();
    const busy = state.loading || state.loadingStatus;
    const total = state.currentData.reduce((sum, item) => sum + (Number(item.totalRequest) || 0), 0);
    const cards = [
        { label: 'Tổng đơn theo bộ lọc', value: total.toLocaleString('vi-VN'), icon: ClipboardList },
        { label: 'Năm thống kê', value: state.year, icon: CalendarDays },
        {
            label: state.tab === 'MONTH' ? 'Số tháng có dữ liệu' : 'Số dịch vụ có dữ liệu',
            value: state.currentData.length,
            icon: Layers,
        },
    ];
    return (
        <section className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                    <BarChart3 size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                        Thống kê số lượng đơn
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">Theo dõi yêu cầu sửa chữa theo tháng và dịch vụ.</p>
                </div>
            </div>
            <StatisticFilters {...state} />
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {cards.map(({ label, value, icon: Icon }, index) => (
                    <div
                        key={label}
                        className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                    >
                        <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-500">{label}</p>
                            <p className="mt-2 text-2xl font-bold text-slate-900">
                                {index !== 1 && (busy || state.error || !state.statusId || !state.currentData.length)
                                    ? '—'
                                    : value}
                            </p>
                        </div>
                        <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                            <Icon size={20} />
                        </div>
                    </div>
                ))}
            </div>
            <div className="rounded-xl border border-slate-200 p-3 sm:p-5">
                <h3 className="font-semibold text-slate-800">
                    {state.tab === 'MONTH' ? 'Biến động số đơn theo tháng' : 'Phân bố số đơn theo dịch vụ'}
                </h3>
                <p className="mb-5 mt-1 text-xs text-slate-500">
                    Năm {state.year} ·{' '}
                    {state.statusList.find((item) => String(item.id_status) === String(state.statusId))?.nameStatus ||
                        'Chưa chọn trạng thái'}
                </p>
                <StatisticChart {...state} />
            </div>
        </section>
    );
}
