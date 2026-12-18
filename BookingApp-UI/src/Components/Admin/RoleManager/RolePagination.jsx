import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function RolePagination({ page, totalPages, loadData, filtered, loading, busy }) {
    const pages = [...new Set([0, page - 1, page, page + 1, totalPages - 1])]
        .filter((p) => p >= 0 && p < totalPages)
        .sort((a, b) => a - b);
    const cls = 'rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40';
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm text-slate-500">
            <span>
                Hiển thị {filtered.length} vai trò · Trang {totalPages ? page + 1 : 0}/{totalPages}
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
                {pages.map((p, i) => (
                    <React.Fragment key={p}>
                        {i > 0 && p - pages[i - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading || busy}
                            aria-current={p === page ? 'page' : undefined}
                            className={`${cls} ${p === page ? 'border-orange-500 bg-orange-500 text-white' : 'bg-white'}`}
                            onClick={() => loadData(p)}
                        >
                            {p + 1}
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
