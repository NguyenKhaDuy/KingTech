import React from 'react';
import Field from './FormField';
import Footer from './FormFooter';
import { input, statuses, money, btn } from './voucherUtils';
import useVoucherForm from './useVoucherForm';
export default function VoucherForm(props) {
    const { staffId, staffName, item, close, busy, statusOptions, statusLoading, statusError } = props;
    const { form, promotions, loading, error, validation, change, selected, submit, retry } = useVoucherForm(props);
    return (
        <form onSubmit={submit} className="space-y-5">
            <section className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
                <p className="text-xs font-semibold uppercase text-orange-700">{item ? 'Nhân viên cập nhật' : 'Nhân viên tạo voucher'}</p>
                <p className="mt-1 font-bold text-slate-800">{staffName || 'Chưa có tên nhân viên'}</p>
                <p className="break-all text-xs text-slate-500">ID: {staffId || 'Không tìm thấy ID nhân viên'}</p>
            </section>
            <fieldset
                disabled={busy || loading || !!error}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
                <h3 className="font-semibold">01 · Thông tin voucher</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Mã voucher">
                        <input
                            className={input}
                            required
                            value={form.code}
                            onChange={(e) => change('code', e.target.value)}
                            placeholder="KINGTECH20"
                        />
                    </Field>
                    <Field label="Trạng thái">
                        <select
                            required
                            disabled={statusLoading || !!statusError}
                            className={input}
                            value={form.status}
                            onChange={(e) => change('status', e.target.value)}
                        >
                            <option value="">Chọn trạng thái</option>
                            {statusOptions.map((k) => (
                                <option key={k} value={k}>
                                    {statuses[k]?.[0] || k}
                                </option>
                            ))}
                        </select>
                    </Field>
                    {[
                        ['maxUsage', 'Số lượt sử dụng tối đa', 1],
                        ['usedCount', 'Số lượt đã sử dụng', 0],
                    ].map(([k, l, min]) => (
                        <Field key={k} label={l}>
                            <input
                                required
                                type="number"
                                min={min}
                                max={k === 'usedCount' ? form.maxUsage : undefined}
                                step="1"
                                className={input}
                                value={form[k]}
                                onChange={(e) => change(k, e.target.value)}
                            />
                        </Field>
                    ))}
                </div>
                <h3 className="border-t pt-4 font-semibold">02 · Chương trình khuyến mãi</h3>
                <Field label="Chương trình">
                    <select
                        required
                        className={input}
                        value={form.promotionId}
                        onChange={(e) => change('promotionId', e.target.value)}
                    >
                        <option value="">{loading ? 'Đang tải...' : 'Chọn chương trình'}</option>
                        {item?.idPromotion &&
                            !promotions.some((p) => String(p.idPromotion) === String(item.idPromotion)) && (
                                <option value={item.idPromotion}>{item.name || item.idPromotion}</option>
                            )}
                        {promotions.map((p) => (
                            <option key={p.idPromotion} value={p.idPromotion}>
                                {p.name} — {p.discountValue}%
                            </option>
                        ))}
                    </select>
                </Field>
                {selected && (
                    <div className="rounded-xl bg-orange-50 p-4">
                        <p className="font-bold text-orange-700">
                            Giảm {selected.discountValue}% · {selected.name}
                        </p>
                        <p className="mt-2 text-sm">
                            Tối đa {money(selected.maxDiscount)} · Đơn từ {money(selected.minOrderValue)}
                        </p>
                        <p className="text-xs text-slate-500">
                            {selected.startDate} – {selected.endDate}
                        </p>
                    </div>
                )}
            </fieldset>
            {(error || validation || statusError) && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {error || validation || statusError}
                    {error && (
                        <button type="button" className={btn} onClick={() => retry((n) => n + 1)}>
                            Thử lại
                        </button>
                    )}
                </div>
            )}
            <Footer
                close={close}
                busy={busy}
                disabled={!staffId || loading || !!error || statusLoading || !!statusError || !statusOptions.includes(form.status)}
                label={item ? 'Lưu thay đổi' : 'Tạo voucher'}
            />
        </form>
    );
}
