import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function ImagePreview({ preview, setPreview }) {
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setPreview(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [setPreview]);

    if (!preview) return null;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem hình ảnh"
            onClick={() => setPreview(null)}
            className="fixed inset-0 z-[10000] !m-0 flex items-center justify-center bg-black/90 p-5"
        >
            <button
                type="button"
                aria-label="Đóng hình ảnh"
                onClick={() => setPreview(null)}
                className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
                <X size={24} />
            </button>

            <img
                src={preview}
                alt="Hình ảnh yêu cầu sửa chữa"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[85dvh] max-w-[90vw] rounded-xl object-contain shadow-2xl"
            />
        </div>,
        document.body,
    );
}