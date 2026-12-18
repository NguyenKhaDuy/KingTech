import { UserRoundPlus, X } from 'lucide-react';

export default function ModalHeader({ loading, onClose }) {
    return (
        <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 px-5 py-5 sm:px-7">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <UserRoundPlus size={25} />
            </div>
            <div className="min-w-0 flex-1">
                <h2 id="technician-modal-title" className="text-xl font-bold tracking-tight text-slate-900">
                    Thêm kỹ thuật viên
                </h2>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                    Tạo tài khoản kỹ thuật viên mới trên KingTech
                </p>
            </div>
            <button
                type="button"
                aria-label="Đóng"
                disabled={loading}
                onClick={onClose}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            >
                <X size={21} />
            </button>
        </header>
    );
}
