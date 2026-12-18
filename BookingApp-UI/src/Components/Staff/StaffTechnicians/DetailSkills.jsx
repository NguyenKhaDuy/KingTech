import { ShieldCheck } from 'lucide-react';
import { display } from './technicianUtils.js';
import Section from './Section.jsx';

export default function DetailSkills({ skills }) {
    return (
        <Section title="Kỹ năng" icon={ShieldCheck}>
            {skills.length ? (
                <div className="flex flex-wrap gap-2">
                    {skills.map((s, i) => (
                        <span key={i} className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700">
                            {typeof s === 'string' ? s : display(s.name_skill || s.name)}
                        </span>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-slate-500">Chưa có kỹ năng</p>
            )}
        </Section>
    );
}
