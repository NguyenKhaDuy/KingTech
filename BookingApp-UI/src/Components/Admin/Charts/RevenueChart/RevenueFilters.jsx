import React from 'react';
import { Filter } from 'lucide-react';
import DatePickerInput from './DatePickerInput.jsx';
const field =
    'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100';
export default function RevenueFilters({
    mode,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    month,
    setMonth,
    year,
    setYear,
}) {
    return (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Filter size={17} className="text-orange-500" /> Bộ lọc thời gian
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mode === 'DAY' && (
                    <>
                        <DatePickerInput label="Từ ngày" value={dateFrom} onChange={setDateFrom} />
                        <DatePickerInput label="Đến ngày" value={dateTo} onChange={setDateTo} />
                    </>
                )}
                {mode === 'MONTH' && (
                    <label>
                        <span className="mb-2 block text-sm font-medium text-slate-600">Tháng thống kê</span>
                        <select value={month} onChange={(e) => setMonth(e.target.value)} className={field}>
                            {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map((m) => (
                                <option key={m} value={m}>
                                    Tháng {Number(m)}
                                </option>
                            ))}
                        </select>
                    </label>
                )}
                {mode === 'YEAR' && (
                    <label>
                        <span className="mb-2 block text-sm font-medium text-slate-600">Năm thống kê</span>
                        <input
                            type="number"
                            min="1"
                            step="1"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            className={field}
                        />
                    </label>
                )}
            </div>
        </section>
    );
}
