import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, X, Loader2 } from 'lucide-react';
export default function DeleteOtpModal({
    selectedIds,
    setConfirmDelete,
    confirmDeleteAction,
    loading,
    deleting,
    canDelete,
}) {
    const busy = loading || deleting;
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !busy) setConfirmDelete(false);
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [busy, setConfirmDelete]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
            onClick={() => !busy && setConfirmDelete(false)}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Xác nhận xóa OTP"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
                <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                        <Trash2 />
                    </div>
                    <button aria-label="Đóng" disabled={busy} onClick={() => setConfirmDelete(false)}>
                        <X size={20} />
                    </button>
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-800">Xóa OTP đã chọn?</h3>
                <p className="mt-2 text-sm text-slate-500">
                    Bạn sắp xóa {selectedIds.length} OTP. Hành động này không thể hoàn tác và có thể làm mã xác thực
                    đang dùng mất hiệu lực.
                </p>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        disabled={busy}
                        onClick={() => setConfirmDelete(false)}
                        className="rounded-xl border px-4 py-2 text-sm"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={busy || !canDelete}
                        onClick={confirmDeleteAction}
                        className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        {deleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}{' '}
                        {deleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
