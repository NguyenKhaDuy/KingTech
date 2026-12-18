import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Gift, X } from 'lucide-react';
export default function PromotionModal({ title, children, onClose, busy, compact }) {
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !busy) onClose();
        };
        document.addEventListener('keydown', fn);
        return () => document.removeEventListener('keydown', fn);
    }, [busy, onClose]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4"
            onClick={() => !busy && onClose()}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className={
                    'flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ' +
                    (compact ? 'max-w-md' : 'max-w-4xl')
                }
            >
                <header className="flex shrink-0 items-center justify-between border-b border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                            <Gift size={22} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold">{title}</h2>
                            <p className="text-xs text-slate-500">Quản lý ưu đãi KingTech</p>
                        </div>
                    </div>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={onClose}
                        aria-label="Đóng"
                        className="rounded-lg p-2 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </header>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50 p-5">{children}</div>
            </section>
        </div>,
        document.body,
    );
}
