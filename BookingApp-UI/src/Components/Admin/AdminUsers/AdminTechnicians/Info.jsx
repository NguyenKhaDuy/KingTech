import { display } from './technicianUtils.js';
export default function Info({ label, value }) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div className="mb-1 text-xs text-slate-500">{label}</div>
            <div className="break-all text-sm font-semibold text-slate-800">{display(value)}</div>
        </div>
    );
}
