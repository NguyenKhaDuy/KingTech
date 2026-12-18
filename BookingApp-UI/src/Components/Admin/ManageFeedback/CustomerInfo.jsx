import React from 'react';
import { UserRound } from 'lucide-react';
export default function CustomerInfo({ selected }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <h4 className="mb-4 flex items-center gap-2 font-semibold text-slate-800">
                <UserRound size={19} className="text-orange-500" /> Thông tin khách hàng và yêu cầu
            </h4>
            <div className="grid gap-3 sm:grid-cols-2">
                {[
                    ['Khách hàng', selected.name_customer],
                    ['Email', selected.email_customer],
                    ['Số điện thoại', selected.phone_number_customer],
                    ['Dịch vụ', selected.name_service],
                    ['Kỹ thuật viên', selected.name_techinician],
                    ['Mã yêu cầu', selected.id_request],
                    ['Mã phản hồi', selected.id_feedback],
                    ['Mô tả', selected.description],
                ].map(([label, value]) => (
                    <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">{label}</p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium text-slate-800">
                            {value || '—'}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}
