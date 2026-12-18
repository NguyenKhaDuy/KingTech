import React from 'react';
import { AlertCircle, X } from 'lucide-react';
export default function AiNotice({ notice, setNotice }) {
    return notice ? (
        <div
            role="alert"
            className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
            <AlertCircle size={19} className="shrink-0" />
            <span className="flex-1 break-words">{notice}</span>
            <button aria-label="Đóng thông báo" onClick={() => setNotice('')}>
                <X size={18} />
            </button>
        </div>
    ) : null;
}
