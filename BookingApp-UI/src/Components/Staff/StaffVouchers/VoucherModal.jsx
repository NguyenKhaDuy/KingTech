import React from 'react';
import { createPortal } from 'react-dom';
import { TicketPercent, X } from 'lucide-react';
export default function VoucherModal({ title, subtitle, children, close, busy, compact }) {
    React.useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    React.useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !busy) close();
        };
        document.addEventListener('keydown', fn);
        return () => document.removeEventListener('keydown', fn);
    }, [busy, close]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => !busy && close()}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className={`flex max-h-[90vh] w-full ${compact ? 'max-w-md' : 'max-w-3xl'} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <TicketPercent size={24} />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-bold">{title}</h2>
                        <p className="text-xs text-slate-500">{subtitle}</p>
                    </div>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={close}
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
