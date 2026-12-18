import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
export default function DebtModal({ title, onClose, busy = false, children }) {
    const ref = useRef(null);
    useEffect(() => {
        const previous = document.activeElement;
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        ref.current?.focus();
        return () => {
            document.body.style.overflow = old;
            previous?.focus();
        };
    }, []);
    return createPortal(
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !busy) onClose();
            }}
        >
            <section
                ref={ref}
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onKeyDown={(e) => {
                    if (e.key === 'Escape' && !busy) onClose();
                    if (e.key === 'Tab') {
                        const nodes = [
                            ...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),[href]'),
                        ];
                        if (!nodes.length) {
                            e.preventDefault();
                            return;
                        }
                        if (
                            e.shiftKey &&
                            (document.activeElement === nodes[0] || document.activeElement === ref.current)
                        ) {
                            e.preventDefault();
                            nodes.at(-1).focus();
                        } else if (!e.shiftKey && document.activeElement === nodes.at(-1)) {
                            e.preventDefault();
                            nodes[0].focus();
                        }
                    }
                }}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl outline-none"
            >
                <div className="mb-5 flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-800">{title}</h2>
                    <button
                        aria-label="Đóng"
                        disabled={busy}
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                    >
                        <X size={20} />
                    </button>
                </div>
                {children}
            </section>
        </div>,
        document.body,
    );
}
