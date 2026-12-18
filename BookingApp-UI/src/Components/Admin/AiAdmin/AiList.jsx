import React from 'react';
import { Inbox, Loader2 } from 'lucide-react';
import AiItem from './AiItem.jsx';
export default function AiList({ filtered, loading, ...props }) {
    if (loading)
        return (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-12 text-sm text-slate-500">
                <Loader2 className="animate-spin text-orange-500" size={20} /> Đang tải dữ liệu...
            </div>
        );
    return (
        <div className="grid gap-3">
            {filtered.map((item) => (
                <AiItem key={item.id} item={item} {...props} />
            ))}
            {!filtered.length && (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center">
                    <Inbox size={36} className="mb-3 text-slate-300" />
                    <h3 className="font-semibold text-slate-700">Chưa có dữ liệu phù hợp</h3>
                    <p className="mt-1 text-sm text-slate-400">Thử thay đổi từ khóa hoặc thêm dữ liệu mới.</p>
                </div>
            )}
        </div>
    );
}
