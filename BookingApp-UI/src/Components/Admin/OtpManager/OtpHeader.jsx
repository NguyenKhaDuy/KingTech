import React from 'react';
import { KeyRound, RefreshCw, Trash2, X } from 'lucide-react';
export default function OtpHeader({
    selectedKeys,
    canDelete,
    clearSelection,
    setConfirmDelete,
    loading,
    deleting,
    refresh,
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    <KeyRound size={24} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-500">KINGTECH / QUẢN TRỊ</p>
                    <h2 className="text-2xl font-bold text-slate-800">Quản lý OTP</h2>
                    <p className="text-sm text-slate-500">Theo dõi mã xác thực và thời hạn sử dụng</p>
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <button
                    disabled={loading || deleting}
                    onClick={refresh}
                    className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm disabled:opacity-40"
                >
                    <RefreshCw size={16} /> Làm mới
                </button>
                {selectedKeys.length > 0 && (
                    <>
                        <span className="text-sm font-semibold text-orange-600">Đã chọn {selectedKeys.length} OTP</span>
                        <button
                            disabled={loading || deleting}
                            onClick={clearSelection}
                            className="flex items-center gap-1 rounded-xl border bg-white px-3 py-2 text-sm"
                        >
                            <X size={16} /> Bỏ chọn
                        </button>
                        <button
                            disabled={!canDelete || loading || deleting}
                            onClick={() => setConfirmDelete(true)}
                            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-40"
                        >
                            <Trash2 size={16} /> Xóa đã chọn
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
