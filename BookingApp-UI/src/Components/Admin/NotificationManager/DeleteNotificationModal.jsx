import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Bell, Trash2, Save } from 'lucide-react';
export default function DeleteNotificationModal({ cancelDelete, confirmDelete, loadingDelete }) {
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loadingDelete) cancelDelete();
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loadingDelete, cancelDelete]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => {
                if (!loadingDelete) cancelDelete();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label="Thông báo"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Trash2 size={22} />
                    </div>
                    <h3 className="flex-1 text-lg font-bold text-slate-800">Xác nhận xóa</h3>
                    <button
                        type="button"
                        aria-label="Đóng"
                        disabled={loadingDelete}
                        onClick={() => cancelDelete()}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </header>
                <div className="p-5 text-sm text-slate-600">
                    Bạn có chắc muốn xóa thông báo này? Hành động không thể hoàn tác.
                </div>
                <footer className="flex justify-end gap-3 border-t p-4">
                    <button
                        disabled={loadingDelete}
                        onClick={cancelDelete}
                        className="rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Hủy
                    </button>
                    <button
                        disabled={loadingDelete}
                        onClick={confirmDelete}
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loadingDelete ? 'Đang xóa...' : 'Xác nhận xóa'}
                    </button>
                </footer>
            </section>
        </div>,
        document.body,
    );
}
