import React from 'react';
import Label from './Label.jsx';
export default function RequestDescription({ detail }) {
    return (
        <section className="rounded-2xl border bg-white p-4">
            <Label>Mô tả yêu cầu</Label>
            <p className="whitespace-pre-wrap break-words rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                {detail.description || 'Không có mô tả'}
            </p>
        </section>
    );
}
