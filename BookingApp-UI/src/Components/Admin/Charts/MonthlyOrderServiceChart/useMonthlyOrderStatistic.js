import { useEffect, useState } from 'react';
import apiClient from '../../../../utils/apiClient';

import { REQUIRED_STATUSES, normalizeStatus, getResponseData } from './statisticUtils.js';

export default function useMonthlyOrderStatistic() {
    const [tab, setTab] = useState('MONTH');
    const [year, setYear] = useState(new Date().getFullYear());

    const [statusList, setStatusList] = useState([]);
    const [statusId, setStatusId] = useState('');

    const [dataMonth, setDataMonth] = useState([]);
    const [dataService, setDataService] = useState([]);

    const [loadingStatus, setLoadingStatus] = useState(true);
    const [loading, setLoading] = useState(false);
    const [statusError, setStatusError] = useState('');
    const [dataError, setDataError] = useState('');
    const [attempt, setAttempt] = useState(0);
    const retry = () => setAttempt((v) => v + 1);

    const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

    // LẤY DANH SÁCH TRẠNG THÁI
    useEffect(() => {
        const controller = new AbortController();

        const fetchStatuses = async () => {
            try {
                setLoadingStatus(true);
                setStatusError('');

                const res = await apiClient.get('/status/', {
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                const statuses = getResponseData(res);

                if (!Array.isArray(statuses)) throw new Error('Danh sách trạng thái không hợp lệ');
                const requiredStatuses = statuses.filter((item) => {
                    const name = normalizeStatus(item.nameStatus);

                    return REQUIRED_STATUSES.includes(name);
                });

                setStatusList(requiredStatuses);

                // Mặc định chọn COMPLETED
                const defaultStatus =
                    requiredStatuses.find((item) => normalizeStatus(item.nameStatus) === 'COMPLETED') ||
                    requiredStatuses[0];

                if (defaultStatus) {
                    setStatusId(defaultStatus.id_status);
                } else {
                    setStatusId('');

                    console.warn('Không tìm thấy trạng thái thống kê cần thiết:', statuses);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                console.error('Lỗi lấy danh sách trạng thái:', error);

                setStatusList([]);
                setStatusId('');
                setStatusError(error.response?.data?.message || error.message || 'Không tải được trạng thái');
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingStatus(false);
                }
            }
        };

        fetchStatuses();

        return () => controller.abort();
    }, [attempt]);

    // THỐNG KÊ ĐƠN HÀNG
    useEffect(() => {
        if (!statusId || loadingStatus) {
            setLoading(false);
            return;
        }

        const controller = new AbortController();

        const fetchData = async () => {
            setLoading(true);
            setDataError('');
            setDataMonth([]);
            setDataService([]);

            try {
                const endpoint =
                    tab === 'MONTH' ? '/admin/statistic/monthlyOrder/' : '/admin/statistic/monthlyOrderOfService/';

                const res = await apiClient.get(endpoint, {
                    params: {
                        year,
                        id_status: statusId,
                    },
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                const data = getResponseData(res);
                if (!Array.isArray(data)) throw new Error('Dữ liệu thống kê không hợp lệ');

                if (tab === 'MONTH') {
                    setDataMonth(data);
                } else {
                    setDataService(data);
                }
            } catch (error) {
                if (controller.signal.aborted) return;

                console.error('Lỗi thống kê đơn hàng:', error);
                setDataError(error.response?.data?.message || error.message || 'Không tải được thống kê');

                if (tab === 'MONTH') {
                    setDataMonth([]);
                } else {
                    setDataService([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchData();

        return () => controller.abort();
    }, [tab, year, statusId, loadingStatus, attempt]);

    const currentData = tab === 'MONTH' ? dataMonth : dataService;

    return {
        tab,
        setTab,

        year,
        setYear,
        years,

        statusList,
        statusId,
        setStatusId,

        loadingStatus,
        loading,

        error: statusError || dataError,
        retry,
        currentData,
        dataMonth,
        dataService,
    };
}
