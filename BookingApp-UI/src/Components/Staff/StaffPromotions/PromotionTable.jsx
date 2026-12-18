import React from 'react';
import { Loader2, Gift } from 'lucide-react';
import PromotionRow from './PromotionRow';
export default function PromotionTable({ filtered, loading, error, openDetail }) {
    if (error) return null;
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                        {['Khuyến mãi', 'Ưu đãi', 'Thời gian', 'Trạng thái', 'Thao tác'].map((t, i) => (
                            <th key={t} className={`px-4 py-3 ${i === 4 ? 'text-center' : ''}`}>
                                {t}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={5}>
                                <div className="flex justify-center gap-2 p-12">
                                    <Loader2 size={20} className="animate-spin" /> Đang tải...
                                </div>
                            </td>
                        </tr>
                    ) : !filtered.length ? (
                        <tr>
                            <td colSpan={5}>
                                <div className="flex flex-col items-center gap-2 p-12 text-slate-400">
                                    <Gift size={30} /> Không có chương trình phù hợp
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filtered.map((row) => <PromotionRow key={row.idPromotion} {...{ row, openDetail }} />)
                    )}
                </tbody>
            </table>
        </div>
    );
}
