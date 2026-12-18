import React from 'react';
import { MapPin, Building2, Layers } from 'lucide-react';
export default function LocationStats({ rows, totalPages }) {
    const stats = [
        [MapPin, 'Vị trí trên trang', rows.length],
        [Building2, 'Tỉnh/thành trên trang', new Set(rows.map((r) => r.conscious).filter(Boolean)).size],
        [Layers, 'Tổng số trang', totalPages],
    ];
    return (
        <div className="grid gap-3 sm:grid-cols-3">
            {stats.map(([Icon, label, value]) => (
                <div key={label} className="flex items-center gap-4 rounded-xl border bg-white p-4">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Icon size={22} />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="text-2xl font-bold text-slate-900">{value}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}
