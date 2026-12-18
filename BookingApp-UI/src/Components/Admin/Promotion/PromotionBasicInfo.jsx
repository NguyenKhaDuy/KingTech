import React from 'react';
import { input } from './promotionUtils';
export default function PromotionBasicInfo({ form, change }) {
    return (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold text-slate-900">01 · Thông tin chương trình</h3>
            <label className="block space-y-2 text-sm font-medium">
                Tên khuyến mãi *
                <input required className={input} value={form.name} onChange={(e) => change('name', e.target.value)} />
            </label>
            <label className="block space-y-2 text-sm font-medium">
                Mô tả
                <textarea
                    rows={3}
                    className={input}
                    value={form.description}
                    onChange={(e) => change('description', e.target.value)}
                />
            </label>
        </section>
    );
}
