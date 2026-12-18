import React from 'react';
import { motion } from 'framer-motion';
import { Wallet, TicketPercent } from 'lucide-react';
import useRevenueChart from './useRevenueChart.js';
import RevenueHeader from './RevenueHeader.jsx';
import RevenueModeSelector from './RevenueModeSelector.jsx';
import RevenueFilters from './RevenueFilters.jsx';
import RevenueBarChart from './RevenueBarChart.jsx';
const cards = [
    { key: 'totalRevenue', title: 'Tổng doanh thu', Icon: Wallet, color: 'text-orange-600', bg: 'bg-orange-50' },
    { key: 'totalPaidInvoiceRevenue', title: 'Doanh thu hóa đơn đã thanh toán', Icon: Wallet, color: 'text-blue-600', bg: 'bg-blue-50' },
    { key: 'totalUnpaidInvoiceRevenue', title: 'Doanh thu hóa đơn chưa thanh toán', Icon: Wallet, color: 'text-amber-600', bg: 'bg-amber-50' },
    { key: 'totalVoucherCost', title: 'Chi phí voucher đã sử dụng', Icon: TicketPercent, color: 'text-rose-600', bg: 'bg-rose-50' },
    { key: 'totalPaidDebtCost', title: 'Công nợ kỹ thuật viên đã thanh toán', Icon: Wallet, color: 'text-violet-600', bg: 'bg-violet-50' },
    { key: 'totalRevenueCost', title: 'Doanh thu thực tế thu về công ty', Icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
];
export default function RevenueChart() {
    const state = useRevenueChart();
    return (
        <div className="w-full min-w-0 bg-slate-50 p-3 sm:p-6">
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mx-auto w-full min-w-0 max-w-7xl space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
            >
                <RevenueHeader {...state} />
                <RevenueModeSelector {...state} />
                <RevenueFilters {...state} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {cards.map(({ key, title, Icon, color, bg }) => (
                        <div key={key} className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-medium text-slate-500">{title}</p>
                                <div className={`rounded-xl p-3 ${bg} ${color}`}>
                                    <Icon size={23} />
                                </div>
                            </div>
                            <p
                                className={`mt-3 break-words text-2xl font-bold tabular-nums ${color}`}
                                aria-live="polite"
                            >
                                {state.loading
                                    ? 'Đang tải...'
                                    : state.data.length && !state.error
                                      ? `${state.data[0][key].toLocaleString('vi-VN', { maximumFractionDigits: 0 })} ₫`
                                      : '—'}
                            </p>
                            <p className="mt-2 text-xs text-slate-400">
                                {state.data[0]?.label || 'Theo thời gian đã chọn'}
                            </p>
                        </div>
                    ))}
                </div>
                <RevenueBarChart {...state} />
            </motion.div>
        </div>
    );
}
