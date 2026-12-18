import { User, Mail, Phone, CalendarDays, MapPin } from 'lucide-react';
import SectionTitle from './SectionTitle.jsx';
import GenderSelector from './GenderSelector.jsx';

export default function PersonalInformation({ field, form, loading, setForm }) {
    return (
        <section className="space-y-4">
            <SectionTitle icon={User} title="Thông tin cá nhân" />
            {field('full_name', 'Họ và tên', User, 'Nhập họ và tên kỹ thuật viên', { required: true })}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {field('email', 'Email', Mail, 'example@email.com', { type: 'email', required: true })}
                {field('phone_number', 'Số điện thoại', Phone, 'Nhập số điện thoại', {
                    type: 'tel',
                    required: true,
                })}
                {field('dob', 'Ngày sinh', CalendarDays, '', { type: 'date' })}
                <GenderSelector form={form} loading={loading} setForm={setForm} />
            </div>
            {field('address', 'Địa chỉ', MapPin, 'Nhập địa chỉ cư trú')}
        </section>
    );
}
