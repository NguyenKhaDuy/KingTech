import React from 'react';
import useLocationManager from './useLocationManager.js';
import LocationHeader from './LocationHeader.jsx';
import LocationSearch from './LocationSearch.jsx';
import LocationTable from './LocationTable.jsx';
import LocationPagination from './LocationPagination.jsx';
import LocationFormModal from './LocationFormModal.jsx';
import DeleteLocationModal from './DeleteLocationModal.jsx';
import { MapPin, Building2, Layers } from 'lucide-react';
export default function LocationManager() {
    const s = useLocationManager();
    return (
        <div className="min-h-screen space-y-5 bg-slate-50 p-4 md:p-6">
            <LocationHeader {...s} />
            <div className="grid gap-4 sm:grid-cols-3">
                {[
                    [MapPin, 'Vị trí trên trang', s.locations.length],
                    [
                        Building2,
                        'Tỉnh thành trên trang',
                        new Set(s.locations.map((x) => x.conscious).filter(Boolean)).size,
                    ],
                    [Layers, 'Tổng số trang', s.totalPage],
                ].map(([Icon, label, value]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                        <Icon className="mb-3 text-orange-500" />
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-2 text-3xl font-bold text-slate-800">{s.loading ? '—' : value}</p>
                    </div>
                ))}
            </div>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <LocationSearch {...s} />
                <LocationTable {...s} />
                <LocationPagination {...s} />
            </section>
            {s.modalOpen && <LocationFormModal {...s} />} {s.confirmOpen && <DeleteLocationModal {...s} />}
        </div>
    );
}
