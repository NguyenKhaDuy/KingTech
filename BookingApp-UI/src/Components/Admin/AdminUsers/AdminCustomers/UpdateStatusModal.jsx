import { ShieldCheck, X, Loader2, Save } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { getStatus } from './customerUtils.js';

export default function UpdateStatusModal({
    statusTarget,
    savingStatus,
    setStatusTarget,
    statuses,
    newStatus,
    setNewStatus,
    updateStatus,
}) {
    return (
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm"
            onClick={() => !savingStatus && setStatusTarget(null)}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Cập nhật trạng thái tài khoản"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full min-w-0 max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                    <div className="shrink-0 rounded-xl bg-orange-50 p-3 text-orange-600">
                        <ShieldCheck size={22} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h2 className="font-bold text-slate-900">Cập nhật trạng thái tài khoản</h2>
                        <p className="break-words text-xs text-slate-500">{statusTarget.full_name}</p>
                    </div>
                    <button
                        disabled={savingStatus}
                        onClick={() => setStatusTarget(null)}
                        aria-label="Đóng"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="min-h-0 space-y-5 overflow-y-auto p-5">
                    <div className="rounded-xl bg-slate-50 p-3">
                        <p className="mb-2 text-xs text-slate-500">Trạng thái hiện tại</p>
                        <StatusBadge status={getStatus(statusTarget)} />
                    </div>
                    <fieldset disabled={savingStatus} className="space-y-2">
                        <legend className="mb-2 text-sm font-semibold text-slate-700">Trạng thái mới</legend>
                        {statuses.map((status) => (
                            <label
                                key={status}
                                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition hover:border-orange-300 ${newStatus === status ? 'border-orange-400 bg-orange-50' : 'border-slate-200'}`}
                            >
                                <input
                                    type="radio"
                                    name="newAccountStatus"
                                    value={status}
                                    checked={newStatus === status}
                                    onChange={() => setNewStatus(status)}
                                    className="accent-orange-600"
                                />
                                <span className="min-w-0 flex-1">
                                    <StatusBadge status={status} />
                                    <span className="ml-2 text-xs text-slate-500">{status}</span>
                                </span>
                            </label>
                        ))}
                    </fieldset>
                </div>
                <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-white p-5">
                    <button
                        disabled={savingStatus}
                        onClick={() => setStatusTarget(null)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={
                            savingStatus || !statuses.includes(newStatus) || newStatus === getStatus(statusTarget)
                        }
                        onClick={updateStatus}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {savingStatus ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{' '}
                        {savingStatus ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </div>
        </div>
    );
}
