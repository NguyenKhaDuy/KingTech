import React from 'react';
import { input, button } from './promotionUtils';
export default function PromotionServiceSelector({
    form,
    setForm,
    services,
    serviceError,
    serviceLoading,
    serviceSearch,
    setServiceSearch,
    retry,
}) {
    const visible = services.filter((s) =>
        `${s.name || ''} ${s.id}`.toLowerCase().includes(serviceSearch.trim().toLowerCase()),
    );
    const all = visible.length > 0 && visible.every((s) => form.serviceIds.includes(s.id));
    return (
        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="font-bold">03 · Dịch vụ áp dụng</h3>
            <input
                className={input}
                aria-label="Tìm dịch vụ"
                placeholder="Tìm dịch vụ..."
                value={serviceSearch}
                onChange={(e) => setServiceSearch(e.target.value)}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span>Đã chọn {form.serviceIds.length} dịch vụ</span>
                <button
                    type="button"
                    className={button}
                    disabled={serviceLoading || !!serviceError || !visible.length}
                    onClick={() =>
                        setForm((f) => ({
                            ...f,
                            serviceIds: all
                                ? f.serviceIds.filter((id) => !visible.some((s) => s.id === id))
                                : [...new Set([...f.serviceIds, ...visible.map((s) => s.id)])],
                        }))
                    }
                >
                    {all ? 'Bỏ chọn kết quả' : 'Chọn tất cả kết quả'}
                </button>
            </div>
            {serviceLoading ? (
                <p>Đang tải dịch vụ...</p>
            ) : serviceError ? (
                <div className="text-red-600">
                    {serviceError}{' '}
                    <button type="button" className={button} onClick={() => retry((n) => n + 1)}>
                        Thử lại
                    </button>
                </div>
            ) : (
                <div className="grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2">
                    {visible.map((s) => (
                        <label
                            key={s.id}
                            className={
                                'flex items-center gap-3 rounded-xl border p-3 text-sm ' +
                                (form.serviceIds.includes(s.id) ? 'border-orange-300 bg-orange-50' : 'border-slate-200')
                            }
                        >
                            <input
                                type="checkbox"
                                className="h-4 w-4 accent-orange-500"
                                checked={form.serviceIds.includes(s.id)}
                                onChange={(e) =>
                                    setForm((f) => ({
                                        ...f,
                                        serviceIds: e.target.checked
                                            ? [...new Set([...f.serviceIds, s.id])]
                                            : f.serviceIds.filter((id) => id !== s.id),
                                    }))
                                }
                            />
                            <span className="break-all">{s.name || s.id}</span>
                        </label>
                    ))}
                    {!visible.length && <p className="text-sm text-slate-500">Không có dịch vụ phù hợp.</p>}
                </div>
            )}
        </section>
    );
}
