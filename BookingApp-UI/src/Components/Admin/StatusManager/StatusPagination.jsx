import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function StatusPagination({ page, totalPages, loadData, loading, busy, filtered }) {
    const pages = [...new Set([0, page - 1, page, page + 1, totalPages - 1])]
        .filter((n) => n >= 0 && n < totalPages)
        .sort((a, b) => a - b);
    const cls = 'rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40';
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
            <span className="text-sm text-slate-500">
                Hiển thị {filtered.length} trạng thái · Trang {totalPages ? page + 1 : 0}/{totalPages}
            </span>
            <div className="flex items-center gap-1">
                <button
                    aria-label="Trang trước"
                    className={cls}
                    disabled={loading || busy || page === 0}
                    onClick={() => loadData(page - 1)}
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((n, i) => (
                    <React.Fragment key={n}>
                        {i > 0 && n - pages[i - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading || busy}
                            className={`${cls} ${n === page ? 'bg-orange-500 text-white' : ''}`}
                            onClick={() => loadData(n)}
                        >
                            {n + 1}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    className={cls}
                    disabled={loading || busy || page >= totalPages - 1}
                    onClick={() => loadData(page + 1)}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </footer>
    );
}
