import React from 'react';
import { Loader2, AlertCircle, Inbox } from 'lucide-react';
import EmptyState from './EmptyState';
import PromotionRow from './PromotionRow';
import { button } from './promotionUtils';
export default function PromotionTable({ loading, error, filtered, refresh, setSearch, setFilter, open }) {
    if (loading) return <EmptyState icon={Loader2} spin text="Đang tải khuyến mãi..." />;
    if (error)
        return (
            <EmptyState icon={AlertCircle} text={error}>
                <button className={button} onClick={() => refresh((n) => n + 1)}>
                    Thử lại
                </button>
            </EmptyState>
        );
    if (!filtered.length)
        return (
            <EmptyState icon={Inbox} text="Không có khuyến mãi phù hợp">
                <button
                    className={button}
                    onClick={() => {
                        setSearch('');
                        setFilter('ALL');
                    }}
                >
                    Xóa bộ lọc
                </button>
            </EmptyState>
        );
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] table-fixed text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        {['Khuyến mãi', 'Ưu đãi', 'Thời gian', 'Trạng thái', 'Nhân viên', 'Thao tác'].map((x, i) => (
                            <th
                                key={x}
                                className={
                                    'px-4 py-3 ' +
                                    ['w-[24%]', 'w-[18%]', 'w-[15%]', 'w-[13%]', 'w-[19%]', 'w-[11%] text-center'][i]
                                }
                            >
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filtered.map((p) => (
                        <PromotionRow key={p.idPromotion} item={p} onAction={open} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
