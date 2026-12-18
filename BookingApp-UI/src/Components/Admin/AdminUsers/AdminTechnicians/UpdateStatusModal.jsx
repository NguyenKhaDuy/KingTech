import { ShieldCheck, X, RefreshCw, Save } from 'lucide-react';
import { imageSrc, display, accountOf, ACCOUNT, avatarDefault } from './technicianUtils.js';
import AccountBadge from './AccountBadge.jsx';
export default function UpdateStatusModal({
    statusTarget,
    savingStatus,
    setStatusTarget,
    accountStatuses,
    newStatus,
    setNewStatus,
    loadingStatuses,
    statusError,
    loadAccountStatuses,
    saveAccountStatus,
}) {
    const close = () => {
        if (!savingStatus) setStatusTarget(null);
    };
    return (
        <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            onClick={close}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Cập nhật trạng thái tài khoản"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex items-center gap-3 border-b border-slate-100 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <ShieldCheck size={24} />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-bold text-slate-900">Cập nhật trạng thái tài khoản</h2>
                        <p className="text-xs text-slate-500">Quản lý quyền hoạt động kỹ thuật viên</p>
                    </div>
                    <button aria-label="Đóng" disabled={savingStatus} onClick={close}>
                        <X size={20} />
                    </button>
                </header>
                <div className="space-y-4 overflow-y-auto p-5">
                    <div className="flex items-center gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
                        <img
                            src={imageSrc(statusTarget.avatarBase64)}
                            onError={(e) => {
                                if (e.currentTarget.getAttribute('src') !== avatarDefault)
                                    e.currentTarget.src = avatarDefault;
                            }}
                            alt="Avatar"
                            className="h-12 w-12 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                            <p className="break-words font-semibold">{display(statusTarget.full_name)}</p>
                            <p className="break-all text-xs text-slate-500">{display(statusTarget.email)}</p>
                            <AccountBadge value={accountOf(statusTarget)} />
                        </div>
                    </div>
                    <fieldset disabled={savingStatus || loadingStatuses} className="space-y-2">
                        <legend className="mb-3 text-sm font-semibold">Trạng thái mới</legend>
                        {loadingStatuses ? (
                            <p className="text-sm text-slate-500">Đang tải trạng thái...</p>
                        ) : (
                            accountStatuses.map((code) => (
                                <label
                                    key={code}
                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${newStatus === code ? 'border-orange-400 bg-orange-50' : 'border-slate-200 hover:bg-slate-50'}`}
                                >
                                    <input
                                        type="radio"
                                        name="technician-account-status"
                                        checked={newStatus === code}
                                        onChange={() => setNewStatus(code)}
                                        className="accent-orange-500"
                                    />
                                    <div className="flex-1">
                                        <AccountBadge value={code} />
                                        <p className="mt-1 text-xs text-slate-500">{code}</p>
                                    </div>
                                </label>
                            ))
                        )}
                    </fieldset>
                    {statusError && (
                        <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                            {statusError}
                            {!accountStatuses.length && (
                                <button
                                    onClick={() => loadAccountStatuses()}
                                    disabled={loadingStatuses}
                                    className="ml-2 underline"
                                >
                                    Thử lại
                                </button>
                            )}
                        </div>
                    )}
                </div>
                <footer className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4">
                    <button
                        disabled={savingStatus}
                        onClick={close}
                        className="rounded-xl border bg-white px-4 py-2 text-sm"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={
                            savingStatus ||
                            loadingStatuses ||
                            !accountStatuses.includes(newStatus) ||
                            newStatus === accountOf(statusTarget)
                        }
                        onClick={saveAccountStatus}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                        {savingStatus ? <RefreshCw size={16} className="animate-spin" /> : <Save size={16} />}{' '}
                        {savingStatus ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </footer>
            </div>
        </div>
    );
}
