import React from 'react';
import { Trash2, X, Loader2 } from 'lucide-react';
export default function DeleteLevelModal({ confirmDeleteId, setConfirmDeleteId, handleDelete, loading, levels = [] }) {
    const target = levels.find((l) => l.id_level === confirmDeleteId);
    return (
        <div
            className="fixed inset-0 z-[100] !mt-0 flex items-center justify-center backdrop-blur-sm bg-black/40 p-4"
            onClick={() => !loading && setConfirmDeleteId(null)}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Xác nhận xóa cấp bậc"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            >
                <div className="flex items-start justify-between">
                    <span className="rounded-xl bg-red-50 p-3 text-red-600">
                        <Trash2 size={25} />
                    </span>
                    <button
                        aria-label="Đóng"
                        disabled={loading}
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>
                <h3 className="mt-4 text-xl font-bold text-slate-800">Xác nhận xóa cấp bậc</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">Bạn có chắc muốn xóa cấp bậc này?</p>
                <div className="mt-4 break-all rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">
                    {target?.level || String(confirmDeleteId)}
                </div>
                <div className="mt-6 flex justify-end gap-2">
                    <button
                        disabled={loading}
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-xl border px-4 py-2.5 text-sm text-slate-600 disabled:opacity-50"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading}
                        onClick={() => handleDelete(confirmDeleteId)}
                        className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}{' '}
                        {loading ? 'Đang xóa...' : 'Xác nhận xóa'}
                    </button>
                </div>
            </div>
        </div>
    );
}
