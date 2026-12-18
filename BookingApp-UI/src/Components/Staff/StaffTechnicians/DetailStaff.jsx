import { UserRound } from 'lucide-react';
import Info from './Info.jsx';
import Section from './Section.jsx';

export default function DetailStaff({ data }) {
    return (
        <Section title="Nhân viên đã thêm kỹ thuật viên" icon={UserRound}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Info label="Tên nhân viên" value={data.staffName || 'Chưa có thông tin'} />
                <Info label="ID nhân viên" value={data.staffId || 'Chưa có thông tin'} />
            </div>
        </Section>
    );
}
