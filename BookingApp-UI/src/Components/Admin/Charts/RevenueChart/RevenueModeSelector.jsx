import React from 'react';
import { CalendarDays, CalendarRange, Calendar } from 'lucide-react';
const modes = [
    ['DAY', 'Theo ngày', CalendarDays],
    ['MONTH', 'Theo tháng', CalendarRange],
    ['YEAR', 'Theo năm', Calendar],
];
export default function RevenueModeSelector({ mode, setMode }) {
    return (
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {modes.map(([key, label, Icon]) => (
                <button
                    type="button"
                    key={key}
                    aria-pressed={mode === key}
                    onClick={() => setMode(key)}
                    className={`flex items-center justify-center gap-2 rounded-lg px-2 py-3 text-sm font-semibold transition ${mode === key ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-orange-600'}`}
                >
                    <Icon size={17} className="hidden shrink-0 sm:block" />
                    {label}
                </button>
            ))}
        </div>
    );
}
