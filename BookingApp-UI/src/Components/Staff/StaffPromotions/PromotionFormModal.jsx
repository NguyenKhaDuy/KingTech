import React, { useState } from 'react';
import {
    Gift,
    FileText,
    TicketPercent,
    CalendarDays,
    CalendarCheck,
    Wallet,
    ShoppingCart,
    Layers,
    Wrench,
    Search,
    CheckCircle2,
    Circle,
    AlertCircle,
    Loader2,
    Save,
    X,
    Settings2,
    Percent,
} from 'lucide-react';

import PromotionModal from './PromotionModal';
import { serviceId, serviceName, statusLabels, money } from './promotionUtils';

const inputClass = `
    w-full rounded-xl border border-slate-200
    bg-white px-4 py-3 text-sm text-slate-800
    outline-none transition-all
    placeholder:text-slate-400
    focus:border-orange-400
    focus:ring-2 focus:ring-orange-100
    disabled:cursor-not-allowed
    disabled:bg-slate-100
`;

function SectionTitle({ icon: Icon, title, description }) {
    return (
        <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Icon size={20} />
            </div>

            <div>
                <h3 className="text-sm font-bold text-slate-800">{title}</h3>

                {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
            </div>
        </div>
    );
}

function FieldLabel({ children, required = true }) {
    return (
        <span className="mb-2 flex items-center gap-1 text-sm font-semibold text-slate-700">
            {children}

            {required && <span className="text-red-500">*</span>}
        </span>
    );
}

function NumberField({ icon: Icon, label, value, onChange, unit, min = 0, max, placeholder }) {
    return (
        <label className="block min-w-0">
            <FieldLabel>{label}</FieldLabel>

            <div className="relative">
                <Icon
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                    required
                    type="number"
                    min={min}
                    max={max}
                    step="1"
                    value={value ?? ''}
                    placeholder={placeholder}
                    onChange={(e) => onChange(e.target.value)}
                    className={`${inputClass} pl-10 ${unit ? 'pr-14' : ''}`}
                />

                {unit && (
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                        {unit}
                    </span>
                )}
            </div>
        </label>
    );
}

export default function PromotionFormModal({
    modal,
    form,
    setForm,
    busy,
    modalError,
    close,
    save,
    statuses = [],
    services = [],
}) {
    const create = modal === 'create';

    const [serviceSearch, setServiceSearch] = useState('');

    const selectedIds = Array.isArray(form.idServices) ? form.idServices.map(String) : [];

    const change = (key, value) => {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const normalize = (value) =>
        String(value ?? '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .toLowerCase()
            .trim();

    const validServices = services.filter((item) => serviceId(item) != null && String(serviceId(item)).trim() !== '');

    const filteredServices = validServices.filter((item) =>
        normalize(serviceName(item)).includes(normalize(serviceSearch)),
    );

    const allServiceIds = [...new Set(validServices.map((item) => String(serviceId(item))))];

    const allSelected = allServiceIds.length > 0 && allServiceIds.every((id) => selectedIds.includes(id));

    const toggleService = (id) => {
        setForm((previous) => {
            const ids = Array.isArray(previous.idServices) ? previous.idServices.map(String) : [];

            return {
                ...previous,
                idServices: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
            };
        });
    };

    const toggleAllServices = () => {
        setForm((previous) => ({
            ...previous,
            idServices: allSelected ? [] : allServiceIds,
        }));
    };

    const invalidDate = Boolean(form.startDate) && Boolean(form.endDate) && form.endDate < form.startDate;

    const discountValue = Number(form.discountValue) || 0;

    const maxDiscount = Number(form.maxDiscount) || 0;

    const minOrderValue = Number(form.minOrderValue) || 0;

    const totalQuantity = Number(form.totalQuantity) || 0;

    // Không cho cập nhật nếu chưa tải được ID chương trình
    const editNotReady = !create && !form.idPromotion;

    const submitDisabled = busy || invalidDate || editNotReady;

    return (
        <PromotionModal
            title={create ? 'Thêm chương trình khuyến mãi' : 'Cập nhật chương trình'}
            close={close}
            busy={busy}
            maxWidth="1000px"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();

                    if (submitDisabled) return;

                    save(event);
                }}
                className="w-full min-w-0 space-y-5"
            >

                <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-50 p-5">
                    <Gift
                        size={150}
                        strokeWidth={0.8}
                        className="pointer-events-none absolute -bottom-8 -right-6 rotate-12 text-orange-500 opacity-[0.07]"
                    />

                    <div className="relative flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-sm">
                            <Gift size={28} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wider text-orange-600">
                                KingTech Promotion
                            </p>

                            <h2 className="mt-1 text-lg font-bold text-slate-900">
                                {create ? 'Tạo chương trình ưu đãi' : 'Cập nhật chương trình ưu đãi'}
                            </h2>

                            <p className="mt-1 text-sm leading-relaxed text-slate-500">
                                {create
                                    ? 'Thiết lập thông tin và dịch vụ áp dụng cho chương trình khuyến mãi mới.'
                                    : 'Điều chỉnh thông tin và điều kiện áp dụng của chương trình.'}
                            </p>
                        </div>
                    </div>

                    {!create && form.idPromotion && (
                        <div className="relative mt-4 border-t border-orange-100 pt-3">
                            <p className="text-xs text-slate-500">ID chương trình</p>

                            <p className="mt-1 break-all text-xs font-medium text-slate-700">{form.idPromotion}</p>
                        </div>
                    )}
                </div>

                <fieldset disabled={busy || editNotReady} className="min-w-0 space-y-5">

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle
                            icon={FileText}
                            title="Thông tin chương trình"
                            description="Tên và nội dung giới thiệu chương trình khuyến mãi."
                        />

                        <div className="space-y-4">
                            <label className="block">
                                <FieldLabel>Tên chương trình</FieldLabel>

                                <input
                                    required
                                    type="text"
                                    className={inputClass}
                                    placeholder="VD: Ưu đãi khách hàng mới"
                                    value={form.name ?? ''}
                                    onChange={(e) => change('name', e.target.value)}
                                />
                            </label>

                            <label className="block">
                                <FieldLabel>Mô tả chương trình</FieldLabel>

                                <textarea
                                    required
                                    rows={4}
                                    className={`${inputClass} resize-y`}
                                    placeholder="Nhập nội dung mô tả chương trình khuyến mãi..."
                                    value={form.description ?? ''}
                                    onChange={(e) => change('description', e.target.value)}
                                />
                            </label>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle
                            icon={TicketPercent}
                            title="Thiết lập ưu đãi"
                            description="Cấu hình mức giảm giá và điều kiện sử dụng."
                        />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <NumberField
                                icon={Percent}
                                label="Giá trị giảm"
                                value={form.discountValue}
                                onChange={(value) => change('discountValue', value)}
                                min={1}
                                max={100}
                                unit="%"
                                placeholder="VD: 20"
                            />

                            <NumberField
                                icon={Wallet}
                                label="Giảm tối đa"
                                value={form.maxDiscount}
                                onChange={(value) => change('maxDiscount', value)}
                                unit="₫"
                                placeholder="VD: 200000"
                            />

                            <NumberField
                                icon={ShoppingCart}
                                label="Đơn hàng tối thiểu"
                                value={form.minOrderValue}
                                onChange={(value) => change('minOrderValue', value)}
                                unit="₫"
                                placeholder="VD: 500000"
                            />

                            <NumberField
                                icon={Layers}
                                label="Tổng số lượng"
                                value={form.totalQuantity}
                                onChange={(value) => change('totalQuantity', value)}
                                min={1}
                                placeholder="VD: 1000"
                            />
                        </div>

                        {/* Xem trước ưu đãi */}

                        <div className="mt-5 overflow-hidden rounded-xl border border-orange-100 bg-orange-50">
                            <div className="flex items-center gap-2 border-b border-orange-100 px-4 py-3">
                                <TicketPercent size={17} className="text-orange-600" />

                                <span className="text-xs font-bold uppercase tracking-wide text-orange-600">
                                    Xem trước ưu đãi
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-5 p-4">
                                <div className="min-w-[90px]">
                                    <p className="text-xs text-orange-600">Giảm giá</p>

                                    <p className="text-4xl font-extrabold tracking-tight text-orange-600">
                                        {discountValue}%
                                    </p>
                                </div>

                                <div className="min-w-0 flex-1 space-y-2 text-sm text-slate-600">
                                    <p>
                                        Giảm tối đa:{' '}
                                        <span className="font-bold text-slate-800">{money(maxDiscount)}</span>
                                    </p>

                                    <p>
                                        Đơn hàng từ:{' '}
                                        <span className="font-bold text-slate-800">{money(minOrderValue)}</span>
                                    </p>

                                    <p>
                                        Số lượng:{' '}
                                        <span className="font-bold text-slate-800">
                                            {totalQuantity.toLocaleString('vi-VN')}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle
                            icon={CalendarDays}
                            title="Thời gian áp dụng"
                            description="Thiết lập thời gian bắt đầu và kết thúc chương trình."
                        />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block">
                                <FieldLabel>Ngày bắt đầu</FieldLabel>

                                <input
                                    required
                                    type="date"
                                    className={inputClass}
                                    value={form.startDate ?? ''}
                                    max={form.endDate || undefined}
                                    onChange={(e) => change('startDate', e.target.value)}
                                />
                            </label>

                            <label className="block">
                                <FieldLabel>Ngày kết thúc</FieldLabel>

                                <input
                                    required
                                    type="date"
                                    min={form.startDate || undefined}
                                    className={`${inputClass} ${invalidDate ? 'border-red-400' : ''}`}
                                    value={form.endDate ?? ''}
                                    onChange={(e) => change('endDate', e.target.value)}
                                />
                            </label>
                        </div>

                        {invalidDate ? (
                            <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-600">
                                <AlertCircle size={16} className="shrink-0" />
                                Ngày kết thúc không được nhỏ hơn ngày bắt đầu.
                            </div>
                        ) : (
                            <div className="mt-4 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-xs leading-relaxed text-blue-600">
                                <CalendarCheck size={17} className="shrink-0" />
                                Vui lòng kiểm tra thời gian áp dụng trước khi lưu chương trình.
                            </div>
                        )}
                    </section>

                    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                        <SectionTitle
                            icon={Settings2}
                            title="Trạng thái chương trình"
                            description="Lựa chọn trạng thái hoạt động của chương trình."
                        />

                        <label className="block">
                            <FieldLabel>Trạng thái</FieldLabel>

                            <select
                                required
                                className={inputClass}
                                value={form.promotionStatus ?? ''}
                                onChange={(e) => change('promotionStatus', e.target.value)}
                            >
                                <option value="">-- Chọn trạng thái --</option>

                                {statuses.map((status) => (
                                    <option key={status} value={status}>
                                        {statusLabels[status] || status}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </section>

                    {create && (
                        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                            <SectionTitle
                                icon={Wrench}
                                title="Dịch vụ áp dụng"
                                description="Lựa chọn các dịch vụ được áp dụng chương trình khuyến mãi."
                            />

                            {/* Tìm kiếm */}

                            <div className="relative mb-3">
                                <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="text"
                                    placeholder="Tìm kiếm dịch vụ..."
                                    className={`${inputClass} pl-10`}
                                    value={serviceSearch}
                                    onChange={(e) => setServiceSearch(e.target.value)}
                                />

                                {serviceSearch && (
                                    <button
                                        type="button"
                                        aria-label="Xóa tìm kiếm"
                                        onClick={() => setServiceSearch('')}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            {/* Thanh công cụ */}

                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
                                    Đã chọn {selectedIds.length}/{allServiceIds.length} dịch vụ
                                </span>

                                <button
                                    type="button"
                                    disabled={allServiceIds.length === 0}
                                    onClick={toggleAllServices}
                                    className="flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700 disabled:opacity-50"
                                >
                                    {allSelected ? <CheckCircle2 size={16} /> : <Circle size={16} />}

                                    {allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                                </button>
                            </div>

                            {/* Danh sách dịch vụ */}

                            <div className="grid max-h-80 grid-cols-1 gap-2 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
                                {filteredServices.length > 0 ? (
                                    filteredServices.map((item) => {
                                        const id = String(serviceId(item));

                                        const selected = selectedIds.includes(id);

                                        return (
                                            <label
                                                key={id}
                                                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-all ${
                                                    selected
                                                        ? 'border-orange-300 bg-orange-50'
                                                        : 'border-slate-200 bg-white hover:border-orange-200'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selected}
                                                    onChange={() => toggleService(id)}
                                                    className="sr-only"
                                                />

                                                <div
                                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                                                        selected
                                                            ? 'bg-orange-100 text-orange-600'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}
                                                >
                                                    <Wrench size={19} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p
                                                        className={`break-words text-sm font-semibold ${
                                                            selected ? 'text-orange-700' : 'text-slate-700'
                                                        }`}
                                                    >
                                                        {serviceName(item) || 'Dịch vụ chưa có tên'}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {selected ? 'Đã được chọn' : 'Chọn để áp dụng'}
                                                    </p>
                                                </div>

                                                {selected ? (
                                                    <CheckCircle2 size={22} className="shrink-0 text-orange-500" />
                                                ) : (
                                                    <Circle size={22} className="shrink-0 text-slate-300" />
                                                )}
                                            </label>
                                        );
                                    })
                                ) : (
                                    <div className="flex flex-col items-center justify-center gap-2 py-8 text-center sm:col-span-2">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400">
                                            <Wrench size={23} />
                                        </div>

                                        <p className="text-sm font-medium text-slate-600">
                                            {serviceSearch ? 'Không tìm thấy dịch vụ' : 'Không có dịch vụ'}
                                        </p>

                                        <p className="text-xs text-slate-400">
                                            {serviceSearch
                                                ? 'Thử tìm kiếm bằng từ khóa khác.'
                                                : 'Chưa có dữ liệu dịch vụ để lựa chọn.'}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}
                </fieldset>

                {modalError && (
                    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                        <AlertCircle size={21} className="shrink-0 text-red-500" />

                        <div>
                            <p className="text-sm font-bold text-red-700">Có lỗi xảy ra</p>

                            <p className="mt-1 text-sm text-red-600">{modalError}</p>
                        </div>
                    </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 pt-5">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={close}
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={17} />
                        Hủy bỏ
                    </button>

                    <button
                        type="submit"
                        disabled={submitDisabled}
                        className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {busy ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}

                        {busy ? 'Đang xử lý...' : create ? 'Tạo chương trình' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        </PromotionModal>
    );
}
