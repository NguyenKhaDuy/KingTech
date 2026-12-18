import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function OtpPagination({ page, setPage, totalPages, loading, deleting }) {
    const pages = [...new Set([0, page - 1, page, page + 1, totalPages - 1])]
        .filter((i) => i >= 0 && i < totalPages)
        .sort((a, b) => a - b);
    const cls = 'rounded-lg border px-3 py-2 text-sm disabled:opacity-40';
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
            <span className="text-sm text-slate-500">
                Trang {totalPages ? page + 1 : 0} / {totalPages}
            </span>
            <div className="flex items-center gap-1">
                <button
                    aria-label="Trang trước"
                    className={cls}
                    disabled={loading || deleting || page === 0}
                    onClick={() => setPage(page - 1)}
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((i, j) => (
                    <React.Fragment key={i}>
                        {j > 0 && i - pages[j - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading || deleting}
                            aria-current={i === page ? 'page' : undefined}
                            className={`${cls} ${i === page ? 'border-orange-500 bg-orange-500 text-white' : 'hover:bg-orange-50'}`}
                            onClick={() => setPage(i)}
                        >
                            {i + 1}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    className={cls}
                    disabled={loading || deleting || page >= totalPages - 1}
                    onClick={() => setPage(page + 1)}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
