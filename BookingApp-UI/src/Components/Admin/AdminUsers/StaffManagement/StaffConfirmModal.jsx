import {
    Trash2,
    Loader2,
    AlertTriangle,
} from 'lucide-react';
import Modal from "./Modal";
export default function StaffConfirmModal({ staff, onClose, onConfirm, loading }) {
    return (
        <Modal title="Xóa nhân viên" onClose={onClose} maxWidth="max-w-md" busy={loading}>
            <div className="px-6 py-7 text-center">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50">
                    <Trash2 size={34} className="text-red-500" />
                </div>

                <h3 className="text-lg font-bold text-slate-900">Xác nhận xóa nhân viên?</h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    Bạn có chắc chắn muốn xóa nhân viên
                    <span className="mx-1 font-bold text-slate-800">{staff.full_name}</span>
                    khỏi hệ thống không?
                </p>

                <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3 text-left">
                    <AlertTriangle size={18} className="shrink-0 text-amber-600" />

                    <p className="text-xs leading-relaxed text-amber-700">
                        Thao tác này có thể ảnh hưởng đến dữ liệu nghiệp vụ liên quan đến nhân viên.
                    </p>
                </div>
            </div>

            <div className="flex gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
                <button
                    disabled={loading}
                    onClick={onClose}
                    className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    Hủy bỏ
                </button>

                <button
                    disabled={loading}
                    onClick={onConfirm}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                    {loading ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />}

                    {loading ? 'Đang xóa...' : 'Xác nhận xóa'}
                </button>
            </div>
        </Modal>
    );
}
