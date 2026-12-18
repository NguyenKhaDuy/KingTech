import { CircleCheck, Wallet, TriangleAlert, ShieldAlert } from 'lucide-react';
import { DEBT_STATUS, getDebtStatus } from './debtUtils';

const icons = { NO_DEBT: CircleCheck, NORMAL: Wallet, WARNING: TriangleAlert, OVER_LIMIT: ShieldAlert };

export default function DebtStatusBadge({ item }) {
    const status = getDebtStatus(item);
    const { label, color } = DEBT_STATUS[status];
    const Icon = icons[status];
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${color}`}
        >
            <Icon size={15} /> {label}
        </span>
    );
}
