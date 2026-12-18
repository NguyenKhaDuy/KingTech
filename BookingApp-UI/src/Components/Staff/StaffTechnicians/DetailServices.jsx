import { Wrench } from 'lucide-react';
import { display } from './technicianUtils.js';
import Section from './Section.jsx';

export default function DetailServices({ services }) {
    return (
        <Section title="Dịch vụ nhận sửa chữa" icon={Wrench}>
            {services.length ? (
                <div className="flex flex-wrap gap-2">
                    {services.map((s, i) => (
                        <span
                            key={s.id_service || i}
                            className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-700"
                        >
                            {display(s.name_service)}
                        </span>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-slate-500">Chưa đăng ký dịch vụ</p>
            )}
        </Section>
    );
}
