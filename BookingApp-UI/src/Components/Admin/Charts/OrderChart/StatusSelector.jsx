import { statusLabel } from './orderChartUtils.js';
export default function StatusSelector({ statusId, setStatusId, loadingStatus, statusList }) {
    return (
        <label className="block min-w-0 flex-1">
            <span className="mb-2 block text-xs font-semibold text-slate-600">Trạng thái yêu cầu</span>
            <select
                value={statusId}
                onChange={(e) => setStatusId(e.target.value)}
                disabled={loadingStatus || !statusList.length}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-500 disabled:bg-slate-100"
            >
                {loadingStatus || !statusList.length ? (
                    <option value="">{loadingStatus ? 'Đang tải trạng thái...' : 'Không có trạng thái'}</option>
                ) : (
                    statusList.map((item) => (
                        <option key={item.id_status} value={item.id_status}>
                            {statusLabel(item.nameStatus)}
                        </option>
                    ))
                )}
            </select>
        </label>
    );
}
