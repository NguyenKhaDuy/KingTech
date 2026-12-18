import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function LocationPagination({ page, totalPage, loadData, loading }) {
    const pages = [...new Set([1, page - 1, page, page + 1, totalPage])]
        .filter((n) => n >= 1 && n <= totalPage)
        .sort((a, b) => a - b);
    const cls = 'rounded-lg border px-3 py-2 text-sm disabled:opacity-40';
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <span className="text-sm text-slate-500">
                Trang {page} / {totalPage}
            </span>
            <div className="flex items-center gap-1">
                <button
                    aria-label="Trang trước"
                    className={cls}
                    disabled={loading || page <= 1}
                    onClick={() => loadData(page - 1)}
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((n, i) => (
                    <React.Fragment key={n}>
                        {i > 0 && n - pages[i - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading}
                            onClick={() => loadData(n)}
                            className={cls + (n === page ? ' border-orange-500 bg-orange-500 text-white' : ' bg-white')}
                        >
                            {n}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    className={cls}
                    disabled={loading || page >= totalPage}
                    onClick={() => loadData(page + 1)}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
