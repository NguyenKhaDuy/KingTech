import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function LocationPagination({ page, setPage, totalPages, loading }) {
    const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
        .filter((n) => n >= 1 && n <= totalPages)
        .sort((a, b) => a - b);

    const buttonClass =
        'flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition-all hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40';

    const activeClass =
        'flex h-9 min-w-9 items-center justify-center rounded-lg border border-orange-500 bg-orange-500 px-3 text-sm font-semibold text-white shadow-sm';

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-500">
            {/* Thông tin trang */}
            <span>
                Trang <span className="font-semibold text-slate-700">{totalPages ? page : 0}</span>
                {' / '}
                {totalPages}
            </span>

            {/* Phân trang */}
            <div className="flex flex-wrap items-center gap-1.5">
                {/* Trang trước */}
                <button
                    type="button"
                    aria-label="Trang trước"
                    disabled={loading || page <= 1}
                    onClick={() => setPage(page - 1)}
                    className={buttonClass}
                >
                    <ChevronLeft size={18} />
                </button>

                {/* Danh sách số trang */}
                {pages.map((n, index) => (
                    <React.Fragment key={n}>
                        {index > 0 && n - pages[index - 1] > 1 && <span className="px-1 text-slate-400">...</span>}

                        <button
                            type="button"
                            disabled={loading}
                            aria-current={n === page ? 'page' : undefined}
                            onClick={() => setPage(n)}
                            className={n === page ? activeClass : buttonClass}
                        >
                            {n}
                        </button>
                    </React.Fragment>
                ))}

                {/* Trang sau */}
                <button
                    type="button"
                    aria-label="Trang sau"
                    disabled={loading || page >= totalPages}
                    onClick={() => setPage(page + 1)}
                    className={buttonClass}
                >
                    <ChevronRight size={18} />
                </button>
            </div>
        </div>
    );
}
