import { UserRound } from 'lucide-react';
import { statusText, ACCOUNT, accountOf } from './technicianUtils.js';
import Info from './Info.jsx';
import Section from './Section.jsx';

export default function DetailPersonal({ data }) {
    return (
        <Section title="Thông tin kỹ thuật viên" icon={UserRound}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Info label="Mã kỹ thuật viên" value={data.id_user} />
                <Info label="Giới tính" value={data.gender} />
                <Info label="Ngày sinh" value={data.dob} />
                <Info label="Địa chỉ" value={data.address} />
                <Info label="Khu vực làm việc" value={data.working_area} />
                <Info label="Kinh nghiệm" value={data.experience_year == null ? null : `${data.experience_year} năm`} />
                <Info label="Cấp độ" value={data.level} />
                <Info label="Hiệu suất" value={data.efficiency == null ? null : `${data.efficiency}%`} />
                <Info label="Đánh giá tổng" value={data.total_star == null ? null : `${data.total_star} sao`} />
                <Info label="Trạng thái làm việc" value={statusText(data.status_technician)} />
                <Info label="Trạng thái tài khoản" value={ACCOUNT[accountOf(data)]?.[0] || 'Chưa xác định'} />
                <Info label="Ngày tạo" value={data.created_at} />
                <Info label="Cập nhật gần nhất" value={data.updated_at} />
            </div>
        </Section>
    );
}
