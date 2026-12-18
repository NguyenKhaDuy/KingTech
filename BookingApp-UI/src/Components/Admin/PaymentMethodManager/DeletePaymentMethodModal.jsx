import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2 } from 'lucide-react';
export default function DeletePaymentMethodModal({ setConfirmOpen, deletePayment, loading, methods, deleteId }) {
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loading) setConfirmOpen(false);
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loading, setConfirmOpen]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
            onClick={() => !loading && setConfirmOpen(false)}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Xác nhận xóa"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-2xl"
            >
                <Trash2 className="h-12 w-12 rounded-xl bg-red-50 p-3 text-red-600" />
                <h3 className="text-xl font-bold">Xóa phương thức thanh toán?</h3>
                <p className="text-sm text-slate-500">Hành động này không thể hoàn tác.</p>
                <p className="break-all rounded-xl bg-red-50 p-3 font-semibold text-red-700">
                    {methods.find((x) => x.id_method === deleteId)?.name_method || deleteId}
                </p>
                <div className="flex justify-end gap-3">
                    <button
                        disabled={loading}
                        onClick={() => setConfirmOpen(false)}
                        className="rounded-xl border px-4 py-2"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading}
                        onClick={deletePayment}
                        className="rounded-xl bg-red-600 px-4 py-2 text-white disabled:opacity-50"
                    >
                        {loading ? 'Đang xóa...' : 'Xác nhận xóa'}
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}
