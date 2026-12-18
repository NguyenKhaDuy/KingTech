import { getStatusLabel} from "./staffUtils";
export default function StatusBadge({ status }) {
    const styles = {
        ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-100',
        INACTIVE: 'bg-slate-100 text-slate-600 border-slate-200',
        LOCKED: 'bg-red-50 text-red-700 border-red-100',
        SUSPENDED: 'bg-amber-50 text-amber-700 border-amber-100',
    };
    return (
        <span
            className={`inline-flex max-w-full items-center gap-1 whitespace-normal break-words rounded-full border px-2.5 py-1 text-xs font-semibold ${styles[status] || styles.INACTIVE}`}
        >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            {getStatusLabel(status)}
        </span>
    );
}
