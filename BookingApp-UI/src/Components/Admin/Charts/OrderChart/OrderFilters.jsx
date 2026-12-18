import { Filter } from 'lucide-react';
import DatePickerInput from './DatePickerInput.jsx';
import StatusSelector from './StatusSelector.jsx';
export default function OrderFilters({
    mode,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    month,
    setMonth,
    year,
    setYear,
    statusId,
    setStatusId,
    loadingStatus,
    statusList,
}) {
    const inputClass =
        'h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-orange-500';
    return (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Filter size={16} className="text-orange-500" /> Bộ lọc thống kê
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {mode === 'DAY' && (
                    <>
                        <DatePickerInput label="Từ ngày" value={dateFrom} onChange={setDateFrom} />
                        <DatePickerInput label="Đến ngày" value={dateTo} onChange={setDateTo} />
                    </>
                )}
                {mode === 'MONTH' && (
                    <label>
                        <span className="mb-2 block text-xs font-semibold text-slate-600">Tháng thống kê</span>
                        <select className={inputClass} value={month} onChange={(e) => setMonth(e.target.value)}>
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
                        <span className="mb-2 block text-xs font-semibold text-slate-600">Năm thống kê</span>
                        <input
                            type="number"
                            min="1"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            className={inputClass}
                        />
                    </label>
                )}
                <StatusSelector {...{ statusId, setStatusId, loadingStatus, statusList }} />
            </div>
        </section>
    );
}
