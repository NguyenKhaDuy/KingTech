import { Wallet, Users, TrendingUp } from 'lucide-react';
import { debtAmount, money } from './debtUtils';
export default function DebtStats({ rows }) {
    const amounts = rows.map(debtAmount);
    const cards = [
        {
            label: 'Tổng công nợ',
            value: money(amounts.reduce((a, b) => a + b, 0)),
            Icon: Wallet,
            color: 'bg-orange-50 text-orange-600',
        },
        {
            label: 'Kỹ thuật viên có nợ',
            value: amounts.filter((v) => v > 0).length,
            Icon: Users,
            color: 'bg-blue-50 text-blue-600',
        },
        {
            label: 'Công nợ cao nhất',
            value: money(Math.max(0, ...amounts)),
            Icon: TrendingUp,
            color: 'bg-red-50 text-red-600',
        },
    ];
    return (
        <div className="grid gap-4 sm:grid-cols-3">
            {cards.map(({ label, value, Icon, color }) => (
                <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className={`mb-3 inline-flex rounded-xl p-3 ${color}`}>
                        <Icon size={22} />
                    </div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-800">{value}</p>
                    <p className="mt-2 text-xs text-slate-400">Trang hiện tại</p>
                </div>
            ))}
        </div>
    );
}
