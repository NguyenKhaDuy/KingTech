import React from 'react';
export default function InfoItem({ label, value }) {
    return (
        <div className="min-w-0 rounded-xl bg-slate-50 p-3">
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <div className="mt-1 break-words text-sm font-medium text-slate-800">{value ?? '—'}</div>
        </div>
    );
}
