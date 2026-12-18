import React from 'react';
export default function LocationSelectFields({
    form,
    setForm,
    provinces,
    districts,
    wards,
    handleProvinceChange,
    handleDistrictChange,
    addressLoading,
    loading,
    addressError,
}) {
    return (
        <div className="space-y-4">
            {[
                ['Tỉnh/Thành phố', 'province', provinces, handleProvinceChange],
                ['Quận/Huyện', 'district', districts, handleDistrictChange],
                ['Phường/Xã', 'ward', wards, (e) => setForm((p) => ({ ...p, ward: e.target.value }))],
            ].map(([label, key, items, change]) => (
                <label key={key} className="block space-y-2">
                    <span className="text-sm font-semibold text-slate-700">
                        {label} <span className="text-red-500">*</span>
                    </span>
                    <select
                        value={form[key]}
                        onChange={change}
                        disabled={loading || addressLoading || !items.length}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 disabled:opacity-60"
                    >
                        <option value="">Chọn {label}</option>
                        {form[key] && !items.some((x) => x.name === form[key]) && (
                            <option value={form[key]}>{form[key]} (đã lưu)</option>
                        )}
                        {items.map((x) => (
                            <option key={x.code} value={x.name}>
                                {x.name}
                            </option>
                        ))}
                    </select>
                </label>
            ))}
            {addressLoading && <p className="text-sm text-slate-500">Đang tải địa chỉ...</p>}
            {addressError && <p className="text-sm text-red-600">{addressError}</p>}
        </div>
    );
}
