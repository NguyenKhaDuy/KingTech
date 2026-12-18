import { useEffect, useState } from 'react';
import apiClient from '../../../../utils/apiClient';
import { REQUIRED_STATUSES, normalizeStatus, getResponseData, formatDate } from './orderChartUtils.js';
const now = new Date();
const localDate = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const errorMessage = (e) => e.response?.data?.message || e.message || 'Không thể tải dữ liệu.';
export default function useOrderChart() {
    const [mode, setMode] = useState('DAY');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dateFrom, setDateFrom] = useState(localDate);
    const [dateTo, setDateTo] = useState(localDate);
    const [month, setMonth] = useState(String(now.getMonth() + 1).padStart(2, '0'));
    const [year, setYear] = useState(String(now.getFullYear()));
    const [statusList, setStatusList] = useState([]);
    const [statusId, setStatusId] = useState('');
    const [loadingStatus, setLoadingStatus] = useState(true);
    const [statusError, setStatusError] = useState('');
    const [error, setError] = useState('');
    const [revision, setRevision] = useState(0);
    const [statusRevision, setStatusRevision] = useState(0);
    const reload = () => {
        if (statusError || !statusId) {
            setStatusRevision((v) => v + 1);
        } else {
            setRevision((v) => v + 1);
        }
    };
    useEffect(() => {
        const controller = new AbortController();
        setLoadingStatus(true);
        setStatusError('');
        (async () => {
            try {
                const res = await apiClient.get('/status/', { signal: controller.signal });
                if (controller.signal.aborted) return;
                const raw = getResponseData(res);
                if (!Array.isArray(raw)) throw new Error('Dữ liệu trạng thái không hợp lệ.');
                const list = raw.filter(
                    (item) => item?.id_status != null && REQUIRED_STATUSES.includes(normalizeStatus(item.nameStatus)),
                );
                if (!list.length) throw new Error('Không tìm thấy trạng thái thống kê.');
                setStatusList(list);
                setStatusId((prev) =>
                    list.some((s) => String(s.id_status) === String(prev))
                        ? prev
                        : String(
                              (list.find((s) => normalizeStatus(s.nameStatus) === 'COMPLETED') || list[0]).id_status,
                          ),
                );
            } catch (e) {
                if (!controller.signal.aborted) {
                    setStatusList([]);
                    setStatusId('');
                    setStatusError(errorMessage(e));
                }
            } finally {
                if (!controller.signal.aborted) setLoadingStatus(false);
            }
        })();
        return () => controller.abort();
    }, [statusRevision]);
    useEffect(() => {
        setData([]);
        setError('');
        setLoading(false);
        if (loadingStatus || !statusId) return;
        if (mode === 'DAY' && (!dateFrom || !dateTo || dateFrom > dateTo)) {
            setError('Vui lòng chọn khoảng ngày hợp lệ.');
            return;
        }
        if (mode === 'MONTH' && (!Number.isInteger(Number(month)) || Number(month) < 1 || Number(month) > 12)) {
            setError('Tháng phải từ 1 đến 12.');
            return;
        }
        if (mode === 'YEAR' && (!Number.isInteger(Number(year)) || Number(year) < 1)) {
            setError('Vui lòng nhập năm hợp lệ.');
            return;
        }
        const controller = new AbortController();
        setLoading(true);
        const timer = setTimeout(async () => {
            try {
                let endpoint, params, label;
                if (mode === 'DAY') {
                    endpoint = '/admin/statistic/orderOfDay/';
                    params = { dateFrom, dateTo, id_status: statusId };
                    label =
                        dateFrom === dateTo ? formatDate(dateFrom) : `${formatDate(dateFrom)} – ${formatDate(dateTo)}`;
                } else if (mode === 'MONTH') {
                    endpoint = '/admin/statistic/orderOfMonth/';
                    params = { currentMonth: month, id_status: statusId };
                    label = `Tháng ${Number(month)}`;
                } else {
                    endpoint = '/admin/statistic/orderOfYear/';
                    params = { currentYear: year, id_status: statusId };
                    label = `Năm ${year}`;
                }
                const res = await apiClient.get(endpoint, { params, signal: controller.signal });
                if (controller.signal.aborted) return;
                const raw = res.data?.data;
                const total = Number(raw);
                if (
                    raw == null ||
                    !['number', 'string'].includes(typeof raw) ||
                    String(raw).trim() === '' ||
                    !Number.isFinite(total) ||
                    total < 0
                )
                    throw new Error('API không trả về số lượng yêu cầu hợp lệ.');
                setData([{ label, orders: total }]);
            } catch (e) {
                if (!controller.signal.aborted) {
                    setData([]);
                    setError(errorMessage(e));
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }, 300);
        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [mode, dateFrom, dateTo, month, year, statusId, loadingStatus, revision]);
    return {
        mode,
        setMode,
        data,
        loading,
        dateFrom,
        setDateFrom,
        dateTo,
        setDateTo,
        month,
        setMonth,
        year,
        setYear,
        statusList,
        statusId,
        setStatusId,
        loadingStatus,
        statusError,
        error,
        reload,
    };
}
