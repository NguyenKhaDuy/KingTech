import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function PromotionPagination({ page, setPage, totalPages, loading, filtered }) {
    const pages = Array.from(
        { length: Math.min(5, totalPages) },
        (_, i) => Math.max(1, Math.min(page - 2, totalPages - 4)) + i,
    );
    const cls =
        'flex h-10 min-w-10 items-center justify-center rounded-xl border border-slate-200 px-3 disabled:opacity-40';
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-slate-500">
            <span>
                {filtered.length} chương trình · Trang {totalPages ? page : 0}/{totalPages}
            </span>
            <div className="flex gap-1.5">
                <button
                    type="button"
                    aria-label="Trang trước"
                    disabled={loading || page <= 1}
                    onClick={() => setPage(page - 1)}
                    className={cls}
                >
                    <ChevronLeft size={17} />
                </button>
                {pages.map((n) => (
                    <button
                        type="button"
                        key={n}
                        disabled={loading}
                        aria-current={n === page ? 'page' : undefined}
                        onClick={() => setPage(n)}
                        className={`${cls} ${n === page ? 'border-orange-500 bg-orange-500 font-semibold text-white' : 'bg-white hover:bg-slate-50'}`}
                    >
                        {n}
                    </button>
                ))}
                <button
                    type="button"
                    aria-label="Trang sau"
                    disabled={loading || page >= totalPages}
                    onClick={() => setPage(page + 1)}
                    className={cls}
                >
                    <ChevronRight size={17} />
                </button>
            </div>
        </div>
    );
}
