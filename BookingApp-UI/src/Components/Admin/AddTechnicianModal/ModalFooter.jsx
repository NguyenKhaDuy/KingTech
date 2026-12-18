import { UserRoundPlus, Loader2 } from 'lucide-react';

export default function ModalFooter({ loading, onClose }) {
    return (
        <footer className="flex shrink-0 flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-7">
            <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
                Hủy bỏ
            </button>
            <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <UserRoundPlus size={18} />}
                {loading ? 'Đang xử lý...' : 'Thêm kỹ thuật viên'}
            </button>
        </footer>
    );
}
