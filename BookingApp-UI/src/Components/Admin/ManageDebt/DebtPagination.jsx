import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function DebtPagination({ page, totalPages, setPage, loading }) {
    return (
        <div className="flex items-center justify-between rounded-xl border bg-white p-4 text-sm text-slate-500">
            <span>
                Trang {page} / {totalPages}
            </span>
            <div className="flex items-center gap-2">
                <button
                    aria-label="Trang trước"
                    disabled={loading || page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-lg border p-2 disabled:opacity-40"
                >
                    <ChevronLeft size={18} />
                </button>
                <span className="rounded-lg bg-orange-500 px-3 py-2 font-bold text-white">{page}</span>
                <button
                    aria-label="Trang sau"
                    disabled={loading || page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border p-2 disabled:opacity-40"
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
}
