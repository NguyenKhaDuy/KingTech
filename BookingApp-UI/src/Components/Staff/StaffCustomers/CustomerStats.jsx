import { Users, UserCheck, UserX, Layers } from 'lucide-react';
import { getStatus } from './customerUtils.js';

export default function CustomerStats({ customers, totalPages, loading, error }) {
    const active = customers.filter((c) => getStatus(c) === 'ACTIVE').length;
    const items = [
        ['Khách hàng trên trang', customers.length, Users, 'bg-orange-50 text-orange-600'],
        ['Đang hoạt động trên trang', active, UserCheck, 'bg-emerald-50 text-emerald-600'],
        ['Trạng thái khác trên trang', customers.length - active, UserX, 'bg-red-50 text-red-500'],
        ['Tổng số trang', totalPages, Layers, 'bg-blue-50 text-blue-600'],
    ];
    return (
        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {items.map(([label, value, Icon, color]) => (
                <div
                    key={label}
                    className="flex min-w-0 items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-orange-200"
                >
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-500">{label}</p>
                        <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-slate-900">
                            {loading || error ? '—' : value}
                        </p>
                    </div>
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}`}>
                        <Icon size={20} />
                    </div>
                </div>
            ))}
        </div>
    );
}
