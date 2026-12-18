import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function NotificationTypePagination({ page, totalPages, loadData, loading }) {
    const pages = [
        ...new Set([0, page - 1, page, page + 1, totalPages - 1].filter((i) => i >= 0 && i < totalPages)),
    ].sort((a, b) => a - b);
    const cls = 'rounded-lg border border-slate-200 px-3 py-2 text-sm hover:bg-orange-50 disabled:opacity-40';
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
            <span className="text-sm text-slate-500">
                Trang {page + 1} / {totalPages}
            </span>
            <div className="flex items-center gap-1">
                <button
                    aria-label="Trang trước"
                    disabled={loading || page <= 0}
                    onClick={() => loadData(page - 1)}
                    className={cls}
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((i, j) => (
                    <React.Fragment key={i}>
                        {j > 0 && i - pages[j - 1] > 1 && <span className="px-1">…</span>}
                        <button
                            disabled={loading}
                            aria-current={i === page ? 'page' : undefined}
                            onClick={() => loadData(i)}
                            className={`${cls} ${i === page ? 'border-orange-500 bg-orange-500 text-white hover:bg-orange-600' : ''}`}
                        >
                            {i + 1}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    disabled={loading || page >= totalPages - 1}
                    onClick={() => loadData(page + 1)}
                    className={cls}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
