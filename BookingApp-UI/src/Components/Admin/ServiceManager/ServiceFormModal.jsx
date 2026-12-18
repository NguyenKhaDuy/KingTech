import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Grid2X2, X, Loader2 } from 'lucide-react';
import ServiceImageUpload from './ServiceImageUpload';
export default function ServiceFormModal(s) {
    const { editData, serviceName, setServiceName, setModalOpen, saveModal, busy } = s;
    const close = () => {
        if (!busy) setModalOpen(false);
    };
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const key = (e) => {
            if (e.key === 'Escape' && !busy) setModalOpen(false);
        };
        document.addEventListener('keydown', key);
        return () => {
            document.body.style.overflow = old;
            document.removeEventListener('keydown', key);
        };
    }, [busy, setModalOpen]);
    return createPortal(
        <div onClick={close} className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-label="Thông tin dịch vụ"
                onClick={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                    e.preventDefault();
                    saveModal();
                }}
                className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <Grid2X2 size={24} />
                    </div>
                    <h2 className="flex-1 text-lg font-bold">{editData ? 'Cập nhật dịch vụ' : 'Thêm dịch vụ'}</h2>
                    <button type="button" disabled={busy} onClick={close} aria-label="Đóng">
                        <X size={22} />
                    </button>
                </header>
                <fieldset disabled={busy} className="min-h-0 space-y-5 overflow-y-auto p-5">
                    <label className="block text-sm font-medium">
                        Tên dịch vụ *
                        <input
                            required
                            autoFocus
                            value={serviceName}
                            onChange={(e) => setServiceName(e.target.value)}
                            placeholder="Nhập tên dịch vụ"
                            className="mt-2 w-full rounded-xl border bg-slate-50 p-3 outline-none focus:border-orange-500"
                        />
                    </label>
                    <ServiceImageUpload {...s} />
                </fieldset>
                <footer className="flex shrink-0 justify-end gap-3 border-t p-4">
                    <button type="button" disabled={busy} onClick={close} className="rounded-xl border px-4 py-2.5">
                        Hủy
                    </button>
                    <button
                        disabled={busy || !serviceName.trim()}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-white disabled:opacity-50"
                    >
                        {busy && <Loader2 size={16} className="animate-spin" />}
                        {busy ? 'Đang lưu...' : 'Lưu dịch vụ'}
                    </button>
                </footer>
            </form>
        </div>,
        document.body,
    );
}
