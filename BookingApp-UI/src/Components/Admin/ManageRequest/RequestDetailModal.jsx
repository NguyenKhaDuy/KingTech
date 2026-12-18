import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

import RequestDetailHeader from './RequestDetailHeader.jsx';
import RequestInformation from './RequestInformation.jsx';
import RequestDescription from './RequestDescription.jsx';
import RequestImages from './RequestImages.jsx';
import RequestInvoice from './RequestInvoice.jsx';
import RequestFeedback from './RequestFeedback.jsx';
import RequestRating from './RequestRating.jsx';

export default function RequestDetailModal({
    detail,
    setOpen,
    setPreview,
    preview,
}) {
    useEffect(() => {
        const oldOverflow = document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = oldOverflow;
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !preview) {
                setOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [preview, setOpen]);

    if (!detail) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={() => {
                if (!preview) {
                    setOpen(false);
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Chi tiết yêu cầu"
                onClick={(e) => e.stopPropagation()}
                className="relative flex max-h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                {/* HEADER */}
                <div className="shrink-0">
                    <RequestDetailHeader
                        detail={detail}
                        setOpen={setOpen}
                    />
                </div>

                {/* BODY */}
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-slate-50 p-4 md:p-5">
                    {/* THÔNG TIN YÊU CẦU */}
                    <RequestInformation detail={detail} />

                    {/* MÔ TẢ YÊU CẦU */}
                    <RequestDescription detail={detail} />

                    {/* HÌNH ẢNH */}
                    <RequestImages
                        detail={detail}
                        setPreview={setPreview}
                    />

                    {/* HÓA ĐƠN */}
                    {detail.invoices && (
                        <RequestInvoice detail={detail} />
                    )}

                    {/* ĐÁNH GIÁ KỸ THUẬT VIÊN */}
                    <RequestRating detail={detail} />

                    {/* PHẢN HỒI KHÁCH HÀNG */}
                    {Array.isArray(detail.feedback) &&
                        detail.feedback.length > 0 && (
                            <RequestFeedback detail={detail} />
                        )}
                </div>

                {/* FOOTER */}
                <div className="flex shrink-0 justify-end border-t border-slate-200 bg-white px-5 py-4">
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>,
        document.body,
    );
}