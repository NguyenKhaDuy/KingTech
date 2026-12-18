import React from 'react';
import {
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
export default function Pagination({ page, totalPages, onChange, loading }) {
    const pages = Array.from(new Set([1, page - 1, page, page + 1, totalPages]))
        .filter((number) => number >= 1 && number <= totalPages)
        .sort((a, b) => a - b);

    return (
        <div className="flex flex-wrap items-center gap-1.5">
            <button
                aria-label="Trang trước" disabled={page <= 1 || loading}
                onClick={() => onChange(page - 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
                <ChevronLeft size={18} />
            </button>

            {pages.map((number, index) => (
                <React.Fragment key={number}>
                    {index > 0 && number - pages[index - 1] > 1 && <span className="px-1 text-slate-400">...</span>}

                    <button
                        disabled={loading}
                        aria-current={page === number ? 'page' : undefined} onClick={() => onChange(number)}
                        className={`h-9 min-w-[36px] rounded-lg px-2 text-sm font-semibold transition ${
                            page === number
                                ? 'bg-orange-500 text-white'
                                : 'border border-slate-200 text-slate-600 hover:bg-orange-50'
                        }`}
                    >
                        {number}
                    </button>
                </React.Fragment>
            ))}

            <button
                aria-label="Trang sau" disabled={page >= totalPages || loading}
                onClick={() => onChange(page + 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
                <ChevronRight size={18} />
            </button>
        </div>
    );
}
