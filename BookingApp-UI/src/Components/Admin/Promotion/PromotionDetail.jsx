import React from 'react';
import { money } from './promotionUtils';
import Status from './PromotionStatus';
export default function PromotionDetail({ item: p }) {
    const rows = [
        ['Mã khuyến mãi', p.idPromotion],
        ['Tên', p.name],
        ['Mô tả', p.description],
        ['Mức giảm', `${p.discountValue ?? '—'}%`],
        ['Giảm tối đa', money(p.maxDiscount)],
        ['Đơn tối thiểu', money(p.minOrderValue)],
        ['Số lượng', p.totalQuantity],
        ['Bắt đầu', p.startDate],
        ['Kết thúc', p.endDate],
        ['Trạng thái', <Status value={p.promotionStatus} />],
        ['Nhân viên phụ trách', p.staffName],
        ['ID nhân viên', p.idStaff],
        ['Ngày tạo', p.created_at],
        ['Cập nhật', p.updated_at],
    ];
    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-orange-50 p-6 text-orange-900">
                <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase">Chương trình ưu đãi</p>
                    <h3 className="my-2 break-words text-xl font-bold">{p.name}</h3>
                    <Status value={p.promotionStatus} />
                </div>
                <strong className="text-4xl">{p.discountValue ?? '—'}%</strong>
            </div>
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="mb-4 font-bold">Thông tin chi tiết</h3>
                <dl className="grid gap-3 sm:grid-cols-2">
                    {rows.map(([label, value]) => (
                        <div key={label} className="min-w-0 rounded-xl bg-slate-50 p-3">
                            <dt className="text-xs text-slate-500">{label}</dt>
                            <dd className="mt-1 break-all text-sm font-medium">{value ?? '—'}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="mb-3 font-bold">Dịch vụ áp dụng ({p.promotionServiceDTOS?.length || 0})</h3>
                {(p.promotionServiceDTOS || []).map((s, i) => (
                    <div
                        key={s.idPromotionService || s.id_service || i}
                        className="mb-2 rounded-xl border border-slate-200 p-3 text-sm"
                    >
                        <p className="font-semibold">{s.nameService}</p>
                        <p className="break-all text-xs text-slate-500">
                            {s.id_service} · {s.created_at}
                        </p>
                    </div>
                ))}
                {!p.promotionServiceDTOS?.length && <p className="text-sm text-slate-500">Không có dữ liệu dịch vụ.</p>}
            </section>
        </div>
    );
}
