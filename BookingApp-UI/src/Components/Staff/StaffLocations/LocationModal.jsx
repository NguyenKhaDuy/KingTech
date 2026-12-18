import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function LocationModal({ title, close, busy, children }) {
    useEffect(() => {
        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    const handleClose = () => {
        if (!busy) {
            close();
        }
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            onClick={handleClose}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className="relative flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                {/* Header */}
                <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
                    <h2 className="text-lg font-bold text-slate-900">{title}</h2>

                    <button
                        type="button"
                        aria-label="Đóng"
                        disabled={busy}
                        onClick={handleClose}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={22} />
                    </button>
                </header>

                {/* Nội dung modal */}
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">{children}</div>
            </section>
        </div>,
        document.body,
    );
}
