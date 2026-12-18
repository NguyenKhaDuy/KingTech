import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, Loader2 } from 'lucide-react';
export default function DeleteStatusModal({ setConfirmOpen, deleteStatus, busy, deleteTarget }) {
    const close = () => {
        if (!busy) setConfirmOpen(false);
    };
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const key = (e) => {
            if (e.key === 'Escape' && !busy) setConfirmOpen(false);
        };
        document.addEventListener('keydown', key);
        return () => {
            document.body.style.overflow = old;
            document.removeEventListener('keydown', key);
        };
    }, [busy, setConfirmOpen]);
    return createPortal(
        <div onClick={close} className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4">
            <section
                role="dialog"
                aria-modal="true"
                aria-label="Xác nhận xóa"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="mx-auto w-fit rounded-xl bg-red-50 p-4 text-red-600">
                    <Trash2 size={28} />
                </div>
                <h2 className="mt-4 text-center text-xl font-bold">Xác nhận xóa trạng thái</h2>
                <p className="mt-3 text-center text-sm text-slate-600">
                    Bạn có chắc muốn xóa <strong>{deleteTarget?.nameStatus || 'trạng thái này'}</strong>?
                </p>
                <p className="mt-4 rounded-xl bg-red-50 p-3 text-center text-sm text-red-700">
                    Hành động này không thể hoàn tác.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                    <button disabled={busy} onClick={close} className="rounded-xl border px-4 py-2.5">
                        Hủy
                    </button>
                    <button
                        disabled={busy}
                        onClick={deleteStatus}
                        className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-white disabled:opacity-50"
                    >
                        {busy && <Loader2 size={16} className="animate-spin" />}
                        {busy ? 'Đang xóa...' : 'Xác nhận xóa'}
                    </button>
                </div>
            </section>
        </div>,
        document.body,
    );
}
