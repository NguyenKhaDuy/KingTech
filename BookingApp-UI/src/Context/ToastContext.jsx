import { createContext, useContext, useState, useCallback, useRef, useEffect, useMemo } from 'react';

import { createPortal } from 'react-dom';

import { X, CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';

const ToastContext = createContext(null);

const TOAST_DURATION = 7000;

// Cấu hình giao diện theo loại thông báo
const TOAST_CONFIG = {
    success: {
        title: 'Thành công',
        icon: CheckCircle2,
        iconClass: 'bg-green-50 text-green-600',
        progressClass: 'bg-green-500',
        trackClass: 'bg-green-50',
    },

    error: {
        title: 'Thất bại',
        icon: XCircle,
        iconClass: 'bg-red-50 text-red-600',
        progressClass: 'bg-red-500',
        trackClass: 'bg-red-50',
    },

    warning: {
        title: 'Cảnh báo',
        icon: AlertTriangle,
        iconClass: 'bg-amber-50 text-amber-600',
        progressClass: 'bg-amber-500',
        trackClass: 'bg-amber-50',
    },

    info: {
        title: 'Thông báo',
        icon: Info,
        iconClass: 'bg-blue-50 text-blue-600',
        progressClass: 'bg-blue-500',
        trackClass: 'bg-blue-50',
    },
};

export const useToast = () => useContext(ToastContext);

export const ToastProvider = ({ children }) => {
    const [toast, setToast] = useState(null);

    const timeoutRef = useRef(null);
    const sequenceRef = useRef(0);

    // Đóng thông báo
    const closeToast = useCallback(() => {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;

        setToast(null);
    }, []);

    // Hiển thị thông báo
    const showToast = useCallback((message, type = 'success') => {
        // Hủy bộ đếm của thông báo trước
        clearTimeout(timeoutRef.current);

        const id = ++sequenceRef.current;

        setToast({
            id,
            message,
            type: TOAST_CONFIG[type] ? type : 'info',
        });

        timeoutRef.current = setTimeout(() => {
            setToast((current) => (current?.id === id ? null : current));

            timeoutRef.current = null;
        }, TOAST_DURATION);
    }, []);

    // Dọn dẹp timeout khi unmount
    useEffect(() => {
        return () => {
            clearTimeout(timeoutRef.current);
        };
    }, []);

    const contextValue = useMemo(
        () => ({
            showToast,
            closeToast,
        }),
        [showToast, closeToast],
    );

    const config = toast ? TOAST_CONFIG[toast.type] : null;

    const ToastIcon = config?.icon;

    return (
        <ToastContext.Provider value={contextValue}>
            {children}

            <style>
                {`
                    @keyframes kingtechToastEnter {
                        from {
                            opacity: 0;
                            transform: translateX(35px) scale(0.97);
                        }

                        to {
                            opacity: 1;
                            transform: translateX(0) scale(1);
                        }
                    }

                    @keyframes kingtechToastProgress {
                        from {
                            transform: scaleX(1);
                        }

                        to {
                            transform: scaleX(0);
                        }
                    }

                    .kingtech-toast-enter {
                        animation:
                            kingtechToastEnter
                            0.3s
                            cubic-bezier(0.16, 1, 0.3, 1)
                            both;
                    }

                    .kingtech-toast-progress {
                        transform-origin: left;
                        animation-name: kingtechToastProgress;
                        animation-timing-function: linear;
                        animation-fill-mode: forwards;
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .kingtech-toast-enter {
                            animation: none;
                        }

                        .kingtech-toast-progress {
                            animation: none;
                        }
                    }
                `}
            </style>

            {typeof document !== 'undefined' &&
                createPortal(
                    <div
                        className="pointer-events-none fixed bottom-4 right-4 z-[500000] w-[calc(100%-2rem)] max-w-[400px] sm:bottom-6 sm:right-6"
                        aria-live="polite"
                        aria-atomic="true"
                    >
                        {toast && config && (
                            <div
                                key={toast.id}
                                className="kingtech-toast-enter pointer-events-auto overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_40px_rgba(15,23,42,0.12)]"
                                role={toast.type === 'error' ? 'alert' : 'status'}
                            >
                                {/* Nội dung thông báo */}
                                <div className="flex items-start gap-3.5 p-4">
                                    {/* Icon */}
                                    <div
                                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.iconClass} `}
                                    >
                                        <ToastIcon size={23} strokeWidth={2} />
                                    </div>

                                    {/* Tiêu đề và nội dung */}
                                    <div className="min-w-0 flex-1">
                                        <h4 className="text-sm font-bold leading-5 text-slate-900">{config.title}</h4>

                                        <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                                            {toast.message}
                                        </p>

                                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
                                            <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />

                                            <span className="font-medium">KingTech</span>

                                            <span>·</span>

                                            <span>Hệ thống</span>
                                        </div>
                                    </div>

                                    {/* Nút đóng */}
                                    <button
                                        type="button"
                                        onClick={closeToast}
                                        aria-label="Đóng thông báo"
                                        title="Đóng thông báo"
                                        className="-mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                                    >
                                        <X size={17} />
                                    </button>
                                </div>

                                {/* Thanh thời gian tự động đóng */}
                                <div className={`h-[3px] w-full ${config.trackClass} `}>
                                    <div
                                        className={`kingtech-toast-progress h-full w-full ${config.progressClass} `}
                                        style={{
                                            animationDuration: `${TOAST_DURATION}ms`,
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>,
                    document.body,
                )}
        </ToastContext.Provider>
    );
};
