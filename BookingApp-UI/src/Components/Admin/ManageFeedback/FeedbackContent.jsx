import React from 'react';
import { MessageSquare, Clock } from 'lucide-react';
import { formatDate } from './feedbackUtils';
export default function FeedbackContent({ selected }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <h4 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                <MessageSquare size={19} className="text-orange-500" /> Nội dung phản hồi
            </h4>
            <p className="whitespace-pre-wrap break-words rounded-xl bg-orange-50 p-4 text-sm leading-relaxed text-slate-700">
                {selected.content || 'Chưa có nội dung phản hồi'}
            </p>
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                <Clock size={14} />
                {formatDate(selected.created_at)}
            </p>
        </section>
    );
}
