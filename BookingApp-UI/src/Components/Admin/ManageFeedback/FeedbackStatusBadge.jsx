import React from 'react';
import { hasReply } from './feedbackUtils';
export default function FeedbackStatusBadge({ item }) {
    const done = hasReply(item);
    return (
        <span
            className={
                'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ' +
                (done ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')
            }
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {done ? 'Đã phản hồi' : 'Chưa phản hồi'}
        </span>
    );
}
