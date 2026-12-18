import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, MapPin, Trash2, Loader2 } from 'lucide-react';
export default function DeleteLocationModal(props) {
    const { loading } = props;
    const close = () => props.setConfirmOpen(false);
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loading) close();
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loading, close]);
    return createPortal(
        <div
            onClick={() => !loading && close()}
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Xác nhận xóa"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b p-5">
                    <div className="rounded-xl bg-red-50 p-3 text-red-600">
                        <Trash2 size={24} />
                    </div>
                    <h3 className="flex-1 text-xl font-bold text-slate-800">Xác nhận xóa vị trí</h3>
                    <button aria-label="Đóng" disabled={loading} onClick={close}>
                        <X size={20} />
                    </button>
                </header>
                <div className="min-h-0 overflow-y-auto p-5">
                    <p className="text-sm text-slate-600">
                        Bạn có chắc muốn xóa vị trí này? Dữ liệu không thể phục hồi.
                    </p>
                    <div className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                        {[props.deleteTarget?.ward, props.deleteTarget?.district, props.deleteTarget?.conscious]
                            .filter(Boolean)
                            .join(', ') || 'Vị trí đã chọn'}
                    </div>
                </div>
                <footer className="flex shrink-0 justify-end gap-2 border-t bg-slate-50 p-4">
                    <button
                        disabled={loading}
                        onClick={close}
                        className="rounded-xl border bg-white px-4 py-2.5 text-sm"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading}
                        onClick={props.confirmDelete}
                        className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {loading && <Loader2 size={16} className="animate-spin" />}Xác nhận xóa
                    </button>
                </footer>
            </div>
        </div>,
        document.body,
    );
}
