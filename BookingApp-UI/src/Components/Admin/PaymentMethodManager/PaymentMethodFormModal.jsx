import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CreditCard, X, Save } from 'lucide-react';
import PaymentIconUpload from './PaymentIconUpload';
export default function PaymentMethodFormModal(p) {
    const { editData, name, setName, code, setCode, setModalOpen, saveModal, loading } = p;
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loading) setModalOpen(false);
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loading, setModalOpen]);
    const input =
        'mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-orange-500';
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
            onClick={() => !loading && setModalOpen(false)}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-label="Phương thức thanh toán"
                onClick={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                    e.preventDefault();
                    saveModal();
                }}
                className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex items-center gap-3 border-b p-5">
                    <CreditCard className="h-11 w-11 rounded-xl bg-orange-50 p-2 text-orange-500" />
                    <h3 className="flex-1 text-lg font-bold">
                        {editData ? 'Chỉnh sửa phương thức' : 'Thêm phương thức thanh toán'}
                    </h3>
                    <button type="button" aria-label="Đóng" disabled={loading} onClick={() => setModalOpen(false)}>
                        <X />
                    </button>
                </div>
                <div className="space-y-4 overflow-y-auto bg-slate-50 p-5">
                    <label className="block text-sm font-semibold">
                        Tên phương thức <span className="text-red-500">*</span>
                        <input
                            required
                            disabled={loading}
                            className={input}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </label>
                    <label className="block text-sm font-semibold">
                        Nhà cung cấp / Code
                        <input
                            disabled={loading}
                            className={input}
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                        />
                    </label>
                    <PaymentIconUpload {...p} />
                </div>
                <div className="flex justify-end gap-3 border-t p-5">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => setModalOpen(false)}
                        className="rounded-xl border px-4 py-2"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading || !name.trim()}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-white disabled:opacity-50"
                    >
                        <Save size={16} />
                        {loading ? 'Đang lưu...' : 'Lưu thông tin'}
                    </button>
                </div>
            </form>
        </div>,
        document.body,
    );
}
