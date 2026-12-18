import React from 'react';
import { input, fields, statuses } from './promotionUtils';
export default function PromotionDiscountFields({ form, change, options, statusLoading, statusError }) {
    return (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold">02 · Ưu đãi và thời gian áp dụng</h3>
            <div className="grid gap-4 sm:grid-cols-2">
                {fields.map(([key, label, min, max]) => (
                    <label key={key} className="space-y-2 text-sm font-medium">
                        {label} *
                        <input
                            required
                            type="number"
                            step="1"
                            min={min}
                            max={max}
                            className={input}
                            value={form[key]}
                            onChange={(e) => change(key, e.target.value)}
                        />
                    </label>
                ))}
                {[
                    ['startDate', 'Ngày bắt đầu'],
                    ['endDate', 'Ngày kết thúc'],
                ].map(([key, label]) => (
                    <label key={key} className="space-y-2 text-sm font-medium">
                        {label} *
                        <input
                            required
                            type="date"
                            min={key === 'endDate' ? form.startDate : undefined}
                            className={input}
                            value={form[key]}
                            onChange={(e) => change(key, e.target.value)}
                        />
                    </label>
                ))}
            </div>
            <label className="block space-y-2 text-sm font-medium">
                Trạng thái *
                <select
                    required
                    disabled={statusLoading || !!statusError}
                    className={input}
                    value={form.promotionStatus}
                    onChange={(e) => change('promotionStatus', e.target.value)}
                >
                    <option value="">{statusLoading ? 'Đang tải...' : 'Chọn trạng thái'}</option>
                    {options.map((s) => (
                        <option key={s} value={s}>
                            {statuses[s] || s}
                        </option>
                    ))}
                </select>
            </label>
            {statusError && <p className="text-sm text-red-600">{statusError}</p>}
        </section>
    );
}
