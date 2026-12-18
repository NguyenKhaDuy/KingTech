import { CalendarDays, CalendarRange, Calendar } from 'lucide-react';
export default function OrderModeSelector({ mode, setMode }) {
    const modes = [
        ['DAY', 'Theo ngày', CalendarDays],
        ['MONTH', 'Theo tháng', CalendarRange],
        ['YEAR', 'Theo năm', Calendar],
    ];
    return (
        <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1.5">
            {modes.map(([key, label, Icon]) => (
                <button
                    type="button"
                    key={key}
                    aria-pressed={mode === key}
                    onClick={() => setMode(key)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${mode === key ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600 hover:bg-white'}`}
                >
                    <Icon size={17} />
                    {label}
                </button>
            ))}
        </div>
    );
}
