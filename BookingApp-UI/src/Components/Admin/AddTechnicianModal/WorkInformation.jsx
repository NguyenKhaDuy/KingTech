import { BriefcaseBusiness, MapPin, Clock } from 'lucide-react';
import SectionTitle from './SectionTitle.jsx';

export default function WorkInformation({ field }) {
    return (
        <section className="space-y-4 border-t border-slate-100 pt-5">
            <SectionTitle icon={BriefcaseBusiness} title="Thông tin công việc" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field('working_area', 'Khu vực làm việc', MapPin, 'Nhập khu vực làm việc')}
                {field('experience_year', 'Số năm kinh nghiệm', Clock, '0', {
                    type: 'number',
                    min: 0,
                    step: 1,
                    suffix: 'năm',
                })}
            </div>
        </section>
    );
}
