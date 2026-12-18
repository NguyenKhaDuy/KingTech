import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Loader2, Camera, Save } from 'lucide-react';
import avatarDefault from '../../../assets/default-avatar.jpg';
export default function AvatarModal({ avatarFile, uploading, setAvatarFile, preview, upload }) {
    const close = () => {
        if (!uploading) setAvatarFile(null);
    };
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const key = (e) => {
            if (e.key === 'Escape' && !uploading) setAvatarFile(null);
        };
        document.addEventListener('keydown', key);
        return () => {
            document.body.style.overflow = old;
            document.removeEventListener('keydown', key);
        };
    }, [uploading, setAvatarFile]);
    return createPortal(
        <div className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4" onClick={close}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Đổi ảnh đại diện"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            >
                <header className="flex items-center gap-3 border-b border-slate-100 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <Camera size={22} />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-bold text-slate-900">Đổi ảnh đại diện</h2>
                        <p className="text-xs text-slate-500">Xem trước ảnh mới</p>
                    </div>
                    <button
                        disabled={uploading}
                        onClick={close}
                        aria-label="Đóng"
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </header>
                <div className="overflow-y-auto bg-slate-50 p-6 text-center">
                    <img
                        src={preview || avatarDefault}
                        alt="Xem trước ảnh"
                        className="mx-auto h-36 w-36 rounded-full border-4 border-white object-cover ring-4 ring-orange-100"
                    />
                    <p className="mt-5 break-all text-sm font-medium text-slate-700">{avatarFile.name}</p>
                    <p className="text-xs text-slate-500">{(avatarFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <footer className="flex justify-end gap-3 border-t border-slate-100 p-4">
                    <button disabled={uploading} onClick={close} className="rounded-xl border px-4 py-2.5 text-sm">
                        Hủy
                    </button>
                    <button
                        disabled={uploading}
                        onClick={upload}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        {uploading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Lưu ảnh
                    </button>
                </footer>
            </div>
        </div>,
        document.body,
    );
}
