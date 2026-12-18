import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { button } from './promotionUtils';
export default function PromotionPagination({ filtered, loading, current, total, setPage }) {
    const pages = [...new Set([1, current - 1, current, current + 1, total])]
        .filter((n) => n >= 1 && n <= total)
        .sort((a, b) => a - b);
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
            <span className="text-xs text-slate-500">
                {filtered.length} chương trình · Trang {total ? current : 0}/{total}
            </span>
            <div className="flex items-center gap-1">
                <button
                    aria-label="Trang trước"
                    className={button}
                    disabled={loading || current <= 1}
                    onClick={() => setPage(current - 1)}
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((n, i) => (
                    <React.Fragment key={n}>
                        {i > 0 && n - pages[i - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading}
                            aria-current={n === current ? 'page' : undefined}
                            className={button + (n === current ? ' !bg-orange-500 !text-white' : '')}
                            onClick={() => setPage(n)}
                        >
                            {n}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    className={button}
                    disabled={loading || current >= total}
                    onClick={() => setPage(current + 1)}
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </footer>
    );
}
