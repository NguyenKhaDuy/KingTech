import React from 'react';
import {
    Gift,
    TicketPercent,
    CalendarDays,
    CalendarCheck,
    Clock3,
    UserRound,
    Fingerprint,
    Wallet,
    ShoppingCart,
    Layers,
    Wrench,
    CheckCircle2,
    AlertCircle,
    Loader2,
    FileText,
    Hash,
    X,
} from 'lucide-react';

import PromotionModal from './PromotionModal';
import PromotionStatusBadge from './PromotionStatusBadge';
import { money, serviceName } from './promotionUtils';

function SectionTitle({ icon: Icon, title, children }) {
    return (
        <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
                <Icon size={18} className="text-orange-500" />

                <h3 className="text-sm font-bold text-slate-800">{title}</h3>
            </div>

            {children}
        </div>
    );
}

function InfoItem({ icon: Icon, label, value }) {
    return (
        <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                <Icon size={17} />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500">{label}</p>

                <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value ?? '—'}</p>
            </div>
        </div>
    );
}

function StatCard({ icon: Icon, label, value, color }) {
    const colors = {
        orange: 'bg-orange-50 text-orange-600',
        blue: 'bg-blue-50 text-blue-600',
        green: 'bg-emerald-50 text-emerald-600',
    };

    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${
                    colors[color] || colors.orange
                }`}
            >
                <Icon size={20} />
            </div>

            <p className="text-xs text-slate-500">{label}</p>

            <p className="mt-1 break-words text-base font-bold text-slate-900">{value ?? '—'}</p>
        </div>
    );
}

export default function PromotionDetailModal({ detail, busy, modalError, close }) {
    const services = Array.isArray(detail?.promotionServiceDTOS) ? detail.promotionServiceDTOS : [];

    const formatQuantity = (value) => {
        if (value == null) return '—';

        const number = Number(value);

        return Number.isFinite(number) ? number.toLocaleString('vi-VN') : '—';
    };

    const formatMoney = (value) => {
        return value == null ? '—' : money(value);
    };

    return (
        <PromotionModal title="Chi tiết chương trình khuyến mãi" close={close} busy={busy} maxWidth="1000px">

            {busy ? (
                <div className="flex min-h-[280px] flex-col items-center justify-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50">
                        <Loader2 size={28} className="animate-spin text-orange-500" />
                    </div>

                    <div className="text-center">
                        <p className="font-semibold text-slate-700">Đang tải thông tin</p>

                        <p className="mt-1 text-sm text-slate-400">Vui lòng chờ trong giây lát...</p>
                    </div>
                </div>
            ) : modalError ? (

                <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-center">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                        <AlertCircle size={28} />
                    </div>

                    <h3 className="font-bold text-slate-800">Không thể tải thông tin</h3>

                    <p className="max-w-sm text-sm text-slate-500">{modalError}</p>

                    <button
                        type="button"
                        onClick={close}
                        className="mt-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        Đóng
                    </button>
                </div>
            ) : !detail ? (

                <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-slate-400">
                    <Gift size={40} />

                    <p className="text-sm">Không tìm thấy chương trình khuyến mãi.</p>
                </div>
            ) : (
                <div className="w-full min-w-0 space-y-5">

                    <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50 p-5">
                        <Gift
                            size={160}
                            strokeWidth={0.8}
                            className="pointer-events-none absolute -bottom-10 -right-8 rotate-12 text-orange-500 opacity-[0.06]"
                        />

                        <div className="relative">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white shadow-sm">
                                    <Gift size={25} />
                                </div>

                                <PromotionStatusBadge status={detail.promotionStatus} />
                            </div>

                            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-orange-600">
                                KingTech Promotion
                            </p>

                            <h2 className="break-words text-xl font-bold leading-snug text-slate-900">
                                {detail.name || 'Chương trình khuyến mãi'}
                            </h2>

                            <div className="mt-3 flex items-end gap-2">
                                <span className="text-4xl font-extrabold tracking-tight text-orange-600">
                                    {detail.discountValue == null ? '—' : `${detail.discountValue}%`}
                                </span>

                                <span className="mb-1 text-sm font-medium text-orange-500">Giảm giá</span>
                            </div>

                            <div className="mt-4 flex items-start gap-2 border-t border-orange-100 pt-3">
                                <Hash size={15} className="mt-0.5 shrink-0 text-orange-400" />

                                <p className="break-all text-xs text-slate-500">{detail.idPromotion || '—'}</p>
                            </div>
                        </div>
                    </div>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle icon={FileText} title="Mô tả chương trình" />

                        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-600">
                            {detail.description || 'Chưa có mô tả.'}
                        </p>
                    </section>

                    <section>
                        <SectionTitle icon={TicketPercent} title="Thông tin ưu đãi" />

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <StatCard
                                icon={Wallet}
                                label="Giảm tối đa"
                                value={formatMoney(detail.maxDiscount)}
                                color="orange"
                            />

                            <StatCard
                                icon={ShoppingCart}
                                label="Đơn hàng tối thiểu"
                                value={formatMoney(detail.minOrderValue)}
                                color="blue"
                            />

                            <StatCard
                                icon={Layers}
                                label="Tổng số lượng"
                                value={formatQuantity(detail.totalQuantity)}
                                color="green"
                            />
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle icon={CalendarDays} title="Thời gian áp dụng" />

                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600">
                                    <CalendarCheck size={21} />
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-emerald-600">Ngày bắt đầu</p>

                                    <p className="mt-1 text-sm font-bold text-slate-800">{detail.startDate || '—'}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600">
                                    <Clock3 size={21} />
                                </div>

                                <div>
                                    <p className="text-xs font-medium text-orange-600">Ngày kết thúc</p>

                                    <p className="mt-1 text-sm font-bold text-slate-800">{detail.endDate || '—'}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle icon={Wrench} title="Dịch vụ áp dụng">
                            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                                {services.length} dịch vụ
                            </span>
                        </SectionTitle>

                        {services.length > 0 ? (
                            <div className="grid gap-2 sm:grid-cols-2">
                                {services.map((item, index) => {
                                    const service = item.serviceDTO ?? item.service ?? item;

                                    const name = serviceName(service) || 'Dịch vụ chưa có tên';

                                    return (
                                        <div
                                            key={`${service.id_service ?? service.idService ?? 'service'}-${index}`}
                                            className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 transition-colors hover:border-orange-200 hover:bg-orange-50"
                                        >
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-orange-500">
                                                <Wrench size={17} />
                                            </div>

                                            <p className="min-w-0 flex-1 break-words text-sm font-medium text-slate-700">
                                                {name}
                                            </p>

                                            <CheckCircle2 size={17} className="shrink-0 text-emerald-500" />
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-4 py-7">
                                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-white text-slate-400">
                                    <Wrench size={21} />
                                </div>

                                <p className="text-sm font-medium text-slate-600">Không có dịch vụ được liên kết</p>

                                <p className="mt-1 text-center text-xs text-slate-400">
                                    Chưa có thông tin dịch vụ áp dụng.
                                </p>
                            </div>
                        )}
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle icon={UserRound} title="Thông tin nhân viên" />

                        <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 text-lg font-bold text-orange-600">
                                {detail.staffName?.trim().charAt(0).toUpperCase() || 'S'}
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="break-words text-sm font-bold text-slate-800">
                                    {detail.staffName || 'Chưa có thông tin'}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">Nhân viên phụ trách</p>
                            </div>
                        </div>

                        <InfoItem icon={Fingerprint} label="ID nhân viên" value={detail.idStaff} />
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle icon={Clock3} title="Thông tin hệ thống" />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <InfoItem icon={CalendarDays} label="Ngày tạo" value={detail.created_at} />

                            <InfoItem icon={Clock3} label="Cập nhật lần cuối" value={detail.updated_at} />
                        </div>
                    </section>

                    <div className="flex items-center justify-end border-t border-slate-100 pt-4">
                        <button
                            type="button"
                            onClick={close}
                            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100"
                        >
                            <X size={17} />
                            Đóng chi tiết
                        </button>
                    </div>
                </div>
            )}
        </PromotionModal>
    );
}
