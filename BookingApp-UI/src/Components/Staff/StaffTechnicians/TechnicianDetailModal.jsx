import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Wrench, Loader2 } from 'lucide-react';
import TechnicianDetail from './TechnicianDetail';
export default function TechnicianDetailModal({ setShowDetail, loadingDetail, detailError, detailData }) {
    const close = () => setShowDetail(false);
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const key = (e) => {
            if (e.key === 'Escape') setShowDetail(false);
        };
        document.addEventListener('keydown', key);
        return () => {
            document.body.style.overflow = old;
            document.removeEventListener('keydown', key);
        };
    }, [setShowDetail]);
    return createPortal(
        <div className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={close}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Chi tiết kỹ thuật viên"
                className="flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <Wrench size={24} />
                    </div>
                    <div className="flex-1">
                        <h2 className="text-lg font-bold text-slate-900">Chi tiết kỹ thuật viên</h2>
                        <p className="text-xs text-slate-500">Hồ sơ và hoạt động dịch vụ</p>
                    </div>
                    <button
                        type="button"
                        aria-label="Đóng"
                        onClick={close}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X />
                    </button>
                </header>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50 p-5">
                    {loadingDetail ? (
                        <div className="py-16 text-center text-slate-500">
                            <Loader2 className="mx-auto mb-3 animate-spin text-orange-500" />
                            Đang tải thông tin...
                        </div>
                    ) : detailError ? (
                        <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-600">
                            {detailError}
                        </p>
                    ) : detailData ? (
                        <TechnicianDetail data={detailData} />
                    ) : (
                        <p className="py-12 text-center">Không có dữ liệu</p>
                    )}
                </div>
                <footer className="flex shrink-0 justify-end border-t border-slate-200 p-4">
                    <button
                        type="button"
                        onClick={close}
                        className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                    >
                        Đóng
                    </button>
                </footer>
            </div>
        </div>,
        document.body,
    );
}
