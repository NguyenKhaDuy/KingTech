import { motion } from 'framer-motion';
import { ClipboardList, CalendarDays, ShieldCheck } from 'lucide-react';
import useOrderChart from './useOrderChart.js';
import OrderChartHeader from './OrderChartHeader.jsx';
import OrderModeSelector from './OrderModeSelector.jsx';
import OrderFilters from './OrderFilters.jsx';
import OrderBarChart from './OrderBarChart.jsx';
import { formatNumber, statusLabel } from './orderChartUtils.js';
export default function OrderChart() {
    const state = useOrderChart();
    const busy = state.loading || state.loadingStatus;
    const valid = !busy && !state.error && !state.statusError && state.data.length > 0;
    const selected = state.statusList.find((s) => String(s.id_status) === String(state.statusId));
    const cards = [
        [
            'Tổng số yêu cầu',
            busy ? 'Đang tải...' : valid ? formatNumber(state.data[0].orders) : '—',
            ClipboardList,
            'bg-orange-50 text-orange-600',
        ],
        [
            'Chế độ thống kê',
            { DAY: 'Theo ngày', MONTH: 'Theo tháng', YEAR: 'Theo năm' }[state.mode],
            CalendarDays,
            'bg-blue-50 text-blue-600',
        ],
        ['Trạng thái yêu cầu', statusLabel(selected?.nameStatus), ShieldCheck, 'bg-emerald-50 text-emerald-600'],
    ];
    return (
        <div className="w-full min-w-0 bg-slate-50 p-3 sm:p-6">
            <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto w-full max-w-7xl space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
            >
                <OrderChartHeader {...state} />
                <OrderModeSelector {...state} />
                <OrderFilters {...state} />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {cards.map(([label, value, Icon, color]) => (
                        <div
                            key={label}
                            className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 p-4"
                        >
                            <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-500">{label}</p>
                                <p className="mt-2 break-words text-xl font-bold text-slate-900">{value}</p>
                            </div>
                            <div className={`shrink-0 rounded-xl p-3 ${color}`}>
                                <Icon size={22} />
                            </div>
                        </div>
                    ))}
                </div>
                <OrderBarChart {...state} />
            </motion.div>
        </div>
    );
}
