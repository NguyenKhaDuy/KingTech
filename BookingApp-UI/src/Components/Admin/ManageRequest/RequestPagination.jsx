import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function RequestPagination({ page, setPage, totalPages, loading }) {
    const pages = [...new Set([0, page - 1, page, page + 1, totalPages - 1])]
        .filter((i) => i >= 0 && i < totalPages)
        .sort((a, b) => a - b);
    const cls = 'rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40';
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-sm text-slate-500">
                Trang {totalPages ? page + 1 : 0} / {totalPages}
            </p>
            <div className="flex items-center gap-1">
                <button
                    aria-label="Trang trước"
                    disabled={loading || page <= 0}
                    onClick={() => setPage(page - 1)}
                    className={cls}
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((i, k) => (
                    <React.Fragment key={i}>
                        {k > 0 && i - pages[k - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading}
                            aria-current={i === page ? 'page' : undefined}
                            onClick={() => setPage(i)}
                            className={`${cls} ${i === page ? 'bg-orange-500 text-white' : ''}`}
                        >
                            {i + 1}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    disabled={loading || page >= totalPages - 1}
                    onClick={() => setPage(page + 1)}
                    className={cls}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
