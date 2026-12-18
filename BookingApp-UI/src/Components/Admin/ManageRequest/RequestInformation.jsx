import React from 'react';
import InfoItem from './InfoItem.jsx';
import Label from './Label.jsx';
import RequestStatusBadge from './RequestStatusBadge.jsx';
import { formatTime } from '../../../utils/formatDate';
export default function RequestInformation({ detail: d }) {
    return (
        <section className="rounded-2xl border bg-white p-4">
            <Label>Thông tin yêu cầu</Label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoItem label="Khách hàng" value={d.customer?.full_name} />
                <InfoItem label="Số điện thoại" value={d.customer?.phone_number} />
                <InfoItem label="Dịch vụ" value={d.name_service} />
                <InfoItem label="Trạng thái" value={<RequestStatusBadge status={d.status_code} />} />
                <InfoItem label="Kỹ thuật viên" value={d.technicicanDTO?.full_name || 'Chưa gán'} />
                <InfoItem label="SĐT kỹ thuật" value={d.technicicanDTO?.phone_number} />
                <InfoItem label="Email kỹ thuật" value={d.technicicanDTO?.email} />
                <InfoItem
                    label="Thời gian hẹn"
                    value={`${d.scheduled_date || '—'} ${d.scheduled_time ? formatTime(d.scheduled_time) : ''}`}
                />
                {d.location && <InfoItem label="Địa chỉ" value={d.location} />}
            </div>
        </section>
    );
}
