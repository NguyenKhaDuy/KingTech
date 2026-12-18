import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { btn, primary } from './voucherUtils';
export default function VoucherPagination({ filtered, loading, page, pages, setPage }) {
    const nums = [...new Set([1, page - 1, page, page + 1, pages])]
        .filter((n) => n >= 1 && n <= pages)
        .sort((a, b) => a - b);
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4 text-sm text-slate-500">
            <span>
                Hiển thị {filtered.length} voucher · Trang {pages ? page : 0}/{pages}
            </span>
            <div className="flex flex-wrap items-center gap-1">
                <button
                    className={btn}
                    disabled={loading || page <= 1}
                    onClick={() => setPage(page - 1)}
                    aria-label="Trang trước"
                >
                    <ChevronLeft size={16} />
                </button>
                {nums.map((n, i) => (
                    <React.Fragment key={n}>
                        {i > 0 && n - nums[i - 1] > 1 && <span>…</span>}
                        <button className={n === page ? primary : btn} disabled={loading} onClick={() => setPage(n)}>
                            {n}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    className={btn}
                    disabled={loading || page >= pages}
                    onClick={() => setPage(page + 1)}
                    aria-label="Trang sau"
                >
                    <ChevronRight size={16} />
                </button>
            </div>
        </footer>
    );
}
