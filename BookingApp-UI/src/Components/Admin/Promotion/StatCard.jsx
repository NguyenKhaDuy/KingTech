import React from 'react';
export default function StatCard({ label, value, icon: Icon, color }) {
    const colors = {
        orange: 'bg-orange-50 text-orange-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        blue: 'bg-blue-50 text-blue-600',
        amber: 'bg-amber-50 text-amber-600',
        slate: 'bg-slate-100 text-slate-600',
        red: 'bg-red-50 text-red-600',
    };
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className={'mb-3 inline-flex rounded-xl p-3 ' + colors[color]}>
                <Icon size={21} />
            </div>
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
        </div>
    );
}
