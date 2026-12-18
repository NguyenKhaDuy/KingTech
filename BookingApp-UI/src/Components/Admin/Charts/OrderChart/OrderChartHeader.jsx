import { ChartNoAxesCombined, RefreshCw } from 'lucide-react';
export default function OrderChartHeader({ reload, loading, loadingStatus }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <ChartNoAxesCombined size={25} />
                </div>
                <div>
                    <p className="text-xs font-semibold tracking-wide text-orange-600">KINGTECH / THỐNG KÊ</p>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">Thống kê yêu cầu</h2>
                    <p className="mt-1 text-sm text-slate-500">Theo dõi số lượng yêu cầu sửa chữa theo thời gian.</p>
                </div>
            </div>
            <button
                type="button"
                onClick={reload}
                disabled={loading || loadingStatus}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
                <RefreshCw size={16} className={loading || loadingStatus ? 'animate-spin' : ''} /> Làm mới
            </button>
        </div>
    );
}
