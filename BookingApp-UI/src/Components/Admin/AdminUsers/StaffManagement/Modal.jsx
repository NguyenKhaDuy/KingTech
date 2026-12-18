import { useEffect } from 'react';
import { X } from 'lucide-react';
export default function Modal({
    title,
    subtitle,
    icon: Icon,
    children,
    onClose,
    maxWidth = 'max-w-2xl',
    busy = false,
}) {
    useEffect(() => {
        const oldOverflow = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        const handleKeyDown = (event) => {
            if (event.key === 'Escape' && !busy) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = oldOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [onClose, busy]);

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-3 sm:p-5 backdrop-blur-sm"
            onClick={() => !busy && onClose()}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`flex max-h-[92vh] w-full ${maxWidth} flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl`}
                onClick={(event) => event.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div className="flex items-center gap-3">
                        {Icon && (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <Icon size={23} />
                            </div>
                        )}

                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{title}</h2>

                            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
                        </div>
                    </div>

                    <button
                        type="button" aria-label="Đóng"
                        disabled={busy}
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                    >
                        <X size={22} />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}
