import { useEffect, useState } from 'react';
import apiClient from '../../../../utils/apiClient';
const localDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export default function useRevenueChart() {
    const [mode, setMode] = useState('DAY');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dateFrom, setDateFrom] = useState(localDate);
    const [dateTo, setDateTo] = useState(localDate);
    const [month, setMonth] = useState(() => localDate().slice(5, 7));
    const [year, setYear] = useState(() => String(new Date().getFullYear()));
    const [revision, setRevision] = useState(0);
    const refresh = () => setRevision((v) => v + 1);
    useEffect(() => {
        if (
            (mode === 'DAY' && (!dateFrom || !dateTo || dateFrom > dateTo)) ||
            (mode === 'MONTH' &&
                (!month || !Number.isInteger(Number(month)) || Number(month) < 1 || Number(month) > 12)) ||
            (mode === 'YEAR' && (!year || !Number.isInteger(Number(year)) || Number(year) < 1))
        ) {
            setData([]);
            setError('Vui lòng chọn thời gian hợp lệ.');
            setLoading(false);
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        setData([]);
        setError('');
        const timer = setTimeout(async () => {
            try {
                let endpoint, params, label;
                if (mode === 'DAY') {
                    endpoint = '/admin/statistic/revenueOfDay/';
                    params = { dateFrom, dateTo };
                    label = `${dateFrom.split('-').reverse().join('/')} – ${dateTo.split('-').reverse().join('/')}`;
                } else if (mode === 'MONTH') {
                    endpoint = '/admin/statistic/revenueOfMonth/';
                    params = { currentMonth: month };
                    label = `Tháng ${Number(month)}`;
                } else {
                    endpoint = '/admin/statistic/revenueOfYear/';
                    params = { currentYear: year };
                    label = `Năm ${year}`;
                }
                const res = await apiClient.get(endpoint, { params, signal: controller.signal });
                if (controller.signal.aborted) return;
                const keys = ['totalRevenue', 'totalPaidInvoiceRevenue', 'totalUnpaidInvoiceRevenue',
                    'totalVoucherCost', 'totalPaidDebtCost', 'totalRevenueCost'];
                const body = [res?.data?.data, res?.data, res].find(
                    (item) => item && keys.every((key) => item[key] != null),
                );
                if (!body) throw new Error(res?.data?.message || 'API thiếu dữ liệu RevenueResponse.');
                const row = { label };
                for (const key of keys) {
                    const value = body[key];
                    if ((typeof value !== 'number' && typeof value !== 'string') ||
                        String(value).trim() === '' || !Number.isFinite(Number(value))) {
                        throw new Error(`Dữ liệu ${key} không hợp lệ.`);
                    }
                    row[key] = Number(value);
                }
                setData([row]);
            } catch (err) {
                if (!controller.signal.aborted) {
                    setData([]);
                    setError(
                        err?.response?.data?.message ||
                            err?.response?.data?.error ||
                            err?.message ||
                            'Không thể tải thống kê doanh thu.',
                    );
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 300);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [mode, dateFrom, dateTo, month, year, revision]);
    return {
        mode,
        setMode,
        data,
        loading,
        error,
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        month,
        setMonth,
        year,
        setYear,
        refresh,
    };
}
