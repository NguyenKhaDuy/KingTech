import { ACCOUNT } from './technicianUtils.js';
export default function AccountBadge({ value }) {
    const [label, style] = ACCOUNT[value] || ['Chưa xác định', 'bg-slate-100 text-slate-500'];
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold ${style}`}>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            {label}
        </span>
    );
}
