import React from 'react';
import LocationModal from './LocationModal';
export default function LocationDetailModal({ detail, busy, modalError, close }) {
    return (
        <LocationModal title="Chi tiết vị trí" {...{ close, busy }}>
            {busy ? (
                'Đang tải...'
            ) : modalError ? (
                <p className="text-red-600">{modalError}</p>
            ) : (
                <dl className="space-y-3">
                    {[
                        ['ID vị trí', 'id_location'],
                        ['Tỉnh/Thành phố', 'conscious'],
                        ['Quận/Huyện', 'district'],
                        ['Phường/Xã', 'ward'],
                        ['ID nhân viên', 'idStaff'],
                        ['Nhân viên', 'staffName'],
                        ['Ngày tạo', 'created_at'],
                        ['Cập nhật', 'updated_at'],
                    ].map(([label, key]) => (
                        <div key={key} className="rounded-lg bg-slate-50 p-3">
                            <dt className="text-xs text-slate-500">{label}</dt>
                            <dd className="mt-1 break-all text-sm font-medium">{detail?.[key] || '—'}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </LocationModal>
    );
}
