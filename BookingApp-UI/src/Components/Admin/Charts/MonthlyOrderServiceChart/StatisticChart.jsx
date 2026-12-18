import React from 'react';
import { Loader2, BarChart3, AlertCircle, RefreshCw } from 'lucide-react';
import MonthlyChart from './MonthlyChart.jsx';
import ServiceChart from './ServiceChart.jsx';
export default function StatisticChart({
    loadingStatus,
    loading,
    statusId,
    currentData,
    tab,
    dataMonth,
    dataService,
    error,
    retry,
}) {
    if (loadingStatus || loading || error || !statusId || !currentData.length) {
        const busy = loadingStatus || loading;
        const Icon = busy ? Loader2 : error ? AlertCircle : BarChart3;
        return (
            <div className="flex h-[340px] flex-col items-center justify-center gap-3 text-center">
                <div className="rounded-2xl bg-orange-50 p-4 text-orange-500">
                    <Icon size={30} className={busy ? 'animate-spin' : ''} />
                </div>
                <p className="text-sm font-semibold text-slate-700">
                    {busy ? 'Đang tải dữ liệu...' : error ? 'Không thể tải thống kê' : 'Không có dữ liệu'}
                </p>
                <p className="max-w-sm text-xs text-slate-500">
                    {busy ? 'Vui lòng chờ trong giây lát.' : error || 'Hãy chọn năm hoặc trạng thái khác.'}
                </p>
                {!busy && error && (
                    <button
                        type="button"
                        onClick={retry}
                        className="flex items-center gap-2 rounded-lg border border-orange-200 px-3 py-2 text-sm text-orange-600"
                    >
                        <RefreshCw size={15} />
                        Thử lại
                    </button>
                )}
            </div>
        );
    }
    return (
        <div className="w-full min-w-0 overflow-x-auto">
            <div
                className="min-w-[440px]"
                style={{ height: tab === 'MONTH' ? 340 : Math.max(340, dataService.length * 44 + 50) }}
            >
                {tab === 'MONTH' ? <MonthlyChart dataMonth={dataMonth} /> : <ServiceChart dataService={dataService} />}
            </div>
        </div>
    );
}
