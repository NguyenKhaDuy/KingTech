import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, Loader2 } from 'lucide-react';
export default function DeleteNotificationTypeModal({
    setConfirmDelete,
    confirmDeleteAction,
    confirmDelete,
    data,
    loading,
}) {
    const close = () => {
        if (!loading) setConfirmDelete({ open: false, id: null });
    };
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loading) setConfirmDelete({ open: false, id: null });
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loading, setConfirmDelete]);
    const item = data.find((x) => x.id === confirmDelete.id);
    return createPortal(
        <div onClick={close} className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4">
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Xác nhận xóa"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
                <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-red-50 p-3 text-red-600">
                        <Trash2 size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">Xóa loại thông báo?</h3>
                </div>
                <p className="text-sm text-slate-600">Hành động này không thể hoàn tác.</p>
                <div className="my-4 break-all rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                    {item?.type ?? confirmDelete.id}
                </div>
                <div className="flex justify-end gap-3">
                    <button disabled={loading} onClick={close} className="rounded-xl border px-4 py-2.5 text-sm">
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading}
                        onClick={confirmDeleteAction}
                        className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        {loading && <Loader2 size={16} className="animate-spin" />} Xác nhận xóa
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
