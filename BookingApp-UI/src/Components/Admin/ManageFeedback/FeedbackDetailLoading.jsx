import React from 'react';
export default function FeedbackDetailLoading() {
    return (
        <div role="status" className="space-y-4">
            <p className="text-sm text-slate-500">Đang tải chi tiết...</p>
            {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-200" />
            ))}
        </div>
    );
}
