import React from 'react';
import { Loader2, MapPin } from 'lucide-react';
import LocationRow from './LocationRow';
export default function LocationTable({ filtered, loading, error, openDetail }) {
    if (loading)
        return (
            <div className="flex justify-center gap-2 p-12 text-slate-500">
                <Loader2 className="animate-spin" /> Đang tải...
            </div>
        );
    if (error) return null;
    if (!filtered.length)
        return (
            <div className="flex flex-col items-center gap-2 p-12 text-slate-400">
                <MapPin size={32} /> Không có vị trí phù hợp
            </div>
        );
    return (
        <div className="overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[850px] text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        {['STT', 'Tỉnh/Thành phố', 'Quận/Huyện', 'Phường/Xã', 'Nhân viên', 'Ngày tạo', 'Thao tác'].map(
                            (t) => (
                                <th key={t} className="p-4">
                                    {t}
                                </th>
                            ),
                        )}
                    </tr>
                </thead>
                <tbody>
                    {filtered.map((row, index) => (
                        <LocationRow key={row.id_location} {...{ row, index, openDetail }} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
