import React from 'react';
import { UserRound } from 'lucide-react';
import Status from './VoucherStatus';
import { money, servicesOf, btn, staffNameOf, staffIdOf } from './voucherUtils';
export default function VoucherDetail({ item, close }) {
    const rows = [
        ['ID voucher', item.idVoucher],
        ['Chương trình', item.name],
        ['ID khuyến mãi', item.idPromotion],
        ['Giảm tối đa', money(item.maxDiscount)],
        ['Đơn tối thiểu', money(item.minOrderValue)],
        ['Lượt tối đa', item.maxUsage],
        ['Đã sử dụng', item.usedCount],
        ['Bắt đầu', item.startDate],
        ['Kết thúc', item.endDate],
        ['Trạng thái khuyến mãi', item.promotionStatus],
        ['Ngày tạo', item.created_at],
        ['Cập nhật', item.updated_at],
    ];
    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-orange-50 p-6 backdrop-blur-sm">
                <div>
                    <p className="text-xs font-semibold text-orange-700">MÃ VOUCHER</p>
                    <h3 className="my-2 break-all text-2xl font-bold text-orange-900">{item.code}</h3>
                    <Status value={item.status} />
                </div>
                <strong className="text-4xl text-orange-600">{item.discountValue ?? '—'}%</strong>
            </div>
            <dl className="grid gap-3 sm:grid-cols-2">
                {rows.map(([k, v]) => (
                    <div key={k} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
                        <dt className="text-xs text-slate-500">{k}</dt>
                        <dd className="mt-1 break-words text-sm font-medium">{v ?? '—'}</dd>
                    </div>
                ))}
            </dl>
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600"><UserRound size={22} /></div>
                    <div><h3 className="font-bold">Nhân viên phụ trách</h3><p className="text-xs text-slate-500">Thông tin nhân viên được ghi nhận trên voucher</p></div>
                </div>
                <dl className="grid gap-3 sm:grid-cols-2">
                    {[['Tên nhân viên', staffNameOf(item)], ['ID nhân viên', staffIdOf(item)]].map(([label, value]) => (
                        <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-3"><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 break-all text-sm font-semibold">{value || 'Chưa có thông tin'}</dd></div>
                    ))}
                </dl>
            </section>
            <h3 className="font-semibold">Dịch vụ áp dụng</h3>
            <div className="flex flex-wrap gap-2">
                {servicesOf(item).map((s, i) => (
                    <span key={s.idService ?? i} className="rounded-lg bg-orange-50 px-3 py-2 text-sm text-orange-700">
                        {s.serviceName || s.idService}
                    </span>
                ))}
                {!servicesOf(item).length && <p className="text-sm text-slate-500">Không có dữ liệu dịch vụ</p>}
            </div>
            <div className="flex justify-end">
                <button className={btn} onClick={close}>
                    Đóng
                </button>
            </div>
        </div>
    );
}
