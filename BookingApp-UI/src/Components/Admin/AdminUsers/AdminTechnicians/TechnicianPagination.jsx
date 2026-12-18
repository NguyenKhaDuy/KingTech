import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function TechnicianPagination({ filtered, currentPage, totalPages, loading, pages, setCurrentPage }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-3">
            <p className="text-xs text-slate-500">
                Hiển thị {filtered.length} kỹ thuật viên · Trang {currentPage}/{totalPages}
            </p>
            <div className="flex flex-wrap items-center gap-1">
                <button
                    aria-label="Trang trước"
                    disabled={loading || currentPage <= 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                    className="rounded-lg border p-2 disabled:opacity-40"
                >
                    <ChevronLeft size={16} />
                </button>
                {pages.map((p, i) => (
                    <React.Fragment key={p}>
                        {i > 0 && p - pages[i - 1] > 1 && <span>…</span>}
                        <button
                            disabled={loading}
                            onClick={() => setCurrentPage(p)}
                            className={`rounded-lg border px-3 py-1.5 text-sm ${p === currentPage ? 'bg-orange-500 text-white' : 'bg-white text-slate-600'}`}
                        >
                            {p}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    aria-label="Trang sau"
                    disabled={loading || currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                    className="rounded-lg border p-2 disabled:opacity-40"
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </div>
    );
}
