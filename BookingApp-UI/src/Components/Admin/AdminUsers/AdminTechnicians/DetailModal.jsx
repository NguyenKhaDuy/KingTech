import { X } from 'lucide-react';
import TechnicianDetail from './TechnicianDetail.jsx';

export default function DetailModal({ setShowDetail, loadingDetail, detailError, detailData }) {
    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-3"
            onClick={() => setShowDetail(false)}
        >
            <div
                role="dialog" aria-modal="true" aria-label="Chi tiết kỹ thuật viên" className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto overflow-x-hidden rounded-3xl bg-slate-50 p-4 shadow-2xl sm:p-5"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="sticky top-0 z-10 mb-4 flex items-center justify-between border-b border-slate-200 bg-slate-50 pb-3">
                    <h2 className="text-lg font-bold text-slate-800">Chi tiết kỹ thuật viên</h2>
                    <button
                        onClick={() => setShowDetail(false)}
                        className="rounded-xl p-2 text-slate-500 hover:bg-slate-100"
                        aria-label="Đóng"
                    >
                        <X size={22} />
                    </button>
                </div>
                {loadingDetail ? (
                    <div className="py-20 text-center text-slate-500">Đang tải thông tin...</div>
                ) : detailError ? (
                    <div className="py-12 text-center text-red-600">{detailError}</div>
                ) : detailData ? (
                    <TechnicianDetail data={detailData} />
                ) : (
                    <div className="py-12 text-center text-slate-500">Không có dữ liệu</div>
                )}
            </div>
        </div>
    );
}
