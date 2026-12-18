import React from 'react';
import { AlertCircle } from 'lucide-react';
export default function PromotionError({ error, refresh }) {
    return error ? (
        <div role="alert" className="flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} />
            <span className="flex-1">{error}</span>
            <button onClick={refresh} className="font-semibold underline">
                Thử lại
            </button>
        </div>
    ) : null;
}
