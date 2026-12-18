import React from 'react';
import Label from './Label.jsx';
import { MessageSquare } from 'lucide-react';
export default function RequestFeedback({ detail }) {
    const rows = Array.isArray(detail.feedback) ? detail.feedback : [];
    return (
        <section className="rounded-2xl border bg-white p-4">
            <Label>Phản hồi khách hàng ({rows.length})</Label>
            {rows.length ? (
                rows.map((f, i) => (
                    <div key={f.id_feedback || i} className="mb-2 rounded-xl border border-slate-100 bg-slate-50 p-4">
                        <p className="flex items-center gap-2 font-semibold text-slate-800">
                            <MessageSquare size={16} className="text-orange-500" />
                            {f.name_customer || 'Khách hàng'}
                        </p>
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                            {f.content || '—'}
                        </p>
                    </div>
                ))
            ) : (
                <p className="text-sm text-slate-500">Chưa có phản hồi</p>
            )}
        </section>
    );
}
