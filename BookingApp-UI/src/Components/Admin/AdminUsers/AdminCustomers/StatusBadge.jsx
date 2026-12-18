import { STATUS } from './customerUtils.js';

export default function StatusBadge({ status }) {
    const item = STATUS[status] || {
        label: status || 'Chưa xác định',
        style: 'bg-slate-100 text-slate-500 border-slate-200',
    };
    return (
        <span
            className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${item.style}`}
        >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            <span className="break-words">{item.label}</span>
        </span>
    );
}
