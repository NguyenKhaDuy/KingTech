import React from 'react';
export default function DatePickerInput({ value, onChange, label = 'Ngày' }) {
    return (
        <label className="block min-w-0 flex-1">
            <span className="mb-2 block text-sm font-medium text-slate-600">{label}</span>
            <input
                type="date"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
        </label>
    );
}
