import { MapPin } from 'lucide-react';
import Section from './Section.jsx';

export default function DetailLocations({ locations }) {
    return (
        <Section title={`Địa bàn hoạt động (${locations.length})`} icon={MapPin}>
            {locations.length ? (
                <div className="grid max-h-44 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                    {locations.map((loc, i) => (
                        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
                            {[loc.ward, loc.district, loc.conscious].filter(Boolean).join(', ') || 'Chưa cập nhật'}
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-slate-500">Chưa đăng ký địa bàn</p>
            )}
        </Section>
    );
}
