import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function LevelPagination({ page, totalPages, loadData, loading }) {
    const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
        .filter((p) => p >= 1 && p <= totalPages)
        .sort((a, b) => a - b);
    const cls =
        'flex h-9 min-w-[36px] items-center justify-center rounded-lg border border-slate-200 px-2 text-sm hover:bg-orange-50 disabled:opacity-40';
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
            <span className="text-sm text-slate-500">
                {totalPages ? `Trang ${page} / ${totalPages}` : 'Không có trang dữ liệu'}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
                <button
                    aria-label="Trang trước"
                    disabled={loading || page <= 1}
                    onClick={() => loadData(page - 1)}
                    className={cls}
                >
                    <ChevronLeft size={17} />
                </button>
                {pages.map((p, i) => (
                    <React.Fragment key={p}>
                        {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-slate-400">…</span>}
                        <button
                            aria-current={p === page ? 'page' : undefined}
                            disabled={loading || p === page}
                            onClick={() => loadData(p)}
                            className={
                                p === page
                                    ? 'h-9 min-w-[36px] rounded-lg bg-orange-500 px-2 text-sm font-semibold text-white'
                                    : cls
                            }
                        >
                            {p}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    disabled={loading || page >= totalPages}
                    onClick={() => loadData(page + 1)}
                    className={cls}
                >
                    <ChevronRight size={17} />
                </button>
            </div>
        </footer>
    );
}
