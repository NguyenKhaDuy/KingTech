import React from 'react';
import { MapPin, Building2, Map, Home, Save, Loader2, AlertCircle } from 'lucide-react';

import LocationModal from './LocationModal';

const selectClass = `
    h-12 w-full rounded-xl
    border border-slate-200
    bg-white px-3
    text-sm text-slate-700
    outline-none transition
    focus:border-orange-400
    focus:ring-2 focus:ring-orange-100
    disabled:cursor-not-allowed
    disabled:bg-slate-100
    disabled:text-slate-400
`;

export default function LocationFormModal({
    modal,
    form,
    busy,
    modalError,
    close,
    save,

    provinces = [],
    districts = [],
    wards = [],

    addressLoading,
    addressError,
    retryAddresses,

    handleProvinceChange,
    handleDistrictChange,
    handleWardChange,
}) {
    const isEdit = modal === 'edit';

    const disabled = busy || addressLoading || Boolean(addressError) || !form.conscious || !form.district || !form.ward;

    return (
        <LocationModal title={isEdit ? 'Cập nhật vị trí' : 'Thêm vị trí mới'} close={close} busy={busy}>
            <form onSubmit={save} className="space-y-5">
                {/* Giới thiệu */}
                <div className="flex items-center gap-3 rounded-xl bg-orange-50 p-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                        <MapPin size={23} />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-orange-800">Thông tin khu vực</h3>

                        <p className="mt-1 text-xs text-orange-600">Chọn địa chỉ khu vực cung cấp dịch vụ.</p>
                    </div>
                </div>

                {/* ID vị trí */}
                {isEdit && form.id_location && (
                    <div className="rounded-xl bg-slate-50 p-3">
                        <p className="text-xs text-slate-500">ID vị trí</p>

                        <p className="mt-1 break-all text-sm font-medium text-slate-700">{form.id_location}</p>
                    </div>
                )}

                {/* Loading */}
                {addressLoading && (
                    <div className="flex items-center gap-2 rounded-xl bg-blue-50 p-3 text-sm text-blue-600">
                        <Loader2 size={17} className="animate-spin" />
                        Đang tải danh sách địa chỉ...
                    </div>
                )}

                {/* Lỗi địa chỉ */}
                {addressError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                        <AlertCircle size={18} className="shrink-0" />

                        <div className="flex-1">
                            {addressError}
                            <button
                                type="button"
                                onClick={retryAddresses}
                                disabled={busy || addressLoading}
                                className="mt-2 block font-semibold underline disabled:opacity-50"
                            >
                                Thử tải lại địa chỉ
                            </button>
                        </div>
                    </div>
                )}

                {/* Tỉnh / Thành phố */}
                <div>
                    <label
                        htmlFor="location-province"
                        className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                        <Building2 size={17} className="text-orange-500" />
                        Tỉnh / Thành phố
                        <span className="text-red-500">*</span>
                    </label>

                    <select
                        id="location-province"
                        value={form.conscious}
                        onChange={handleProvinceChange}
                        disabled={busy || addressLoading}
                        className={selectClass}
                        required
                    >
                        <option value="">-- Chọn tỉnh / thành phố --</option>

                        {form.conscious && !provinces.some((p) => p.name === form.conscious) && (
                            <option value={form.conscious}>{form.conscious}</option>
                        )}

                        {provinces.map((item) => (
                            <option key={item.code} value={item.name}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Quận / Huyện */}
                <div>
                    <label
                        htmlFor="location-district"
                        className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                        <Map size={17} className="text-orange-500" />
                        Quận / Huyện
                        <span className="text-red-500">*</span>
                    </label>

                    <select
                        id="location-district"
                        value={form.district}
                        onChange={handleDistrictChange}
                        disabled={busy || addressLoading || !form.conscious}
                        className={selectClass}
                        required
                    >
                        <option value="">-- Chọn quận / huyện --</option>

                        {form.district && !districts.some((d) => d.name === form.district) && (
                            <option value={form.district}>{form.district}</option>
                        )}

                        {districts.map((item) => (
                            <option key={item.code} value={item.name}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Phường / Xã */}
                <div>
                    <label
                        htmlFor="location-ward"
                        className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                    >
                        <Home size={17} className="text-orange-500" />
                        Phường / Xã
                        <span className="text-red-500">*</span>
                    </label>

                    <select
                        id="location-ward"
                        value={form.ward}
                        onChange={handleWardChange}
                        disabled={busy || addressLoading || !form.district}
                        className={selectClass}
                        required
                    >
                        <option value="">-- Chọn phường / xã --</option>

                        {form.ward && !wards.some((w) => w.name === form.ward) && (
                            <option value={form.ward}>{form.ward}</option>
                        )}

                        {wards.map((item) => (
                            <option key={item.code} value={item.name}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Địa chỉ đầy đủ */}
                {form.conscious && form.district && form.ward && (
                    <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-orange-700">
                            <MapPin size={17} />
                            Địa chỉ đã chọn
                        </div>

                        <p className="text-sm leading-relaxed text-slate-700">
                            {form.ward}, {form.district}, {form.conscious}
                        </p>
                    </div>
                )}

                {/* Lỗi backend */}
                {modalError && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
                        <AlertCircle size={18} className="shrink-0" />

                        {modalError}
                    </div>
                )}

                {/* Footer */}
                <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                    <button
                        type="button"
                        onClick={close}
                        disabled={busy}
                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                    >
                        Hủy bỏ
                    </button>

                    <button
                        type="submit"
                        disabled={disabled}
                        className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {busy ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}

                        {busy ? 'Đang xử lý...' : isEdit ? 'Lưu thay đổi' : 'Thêm vị trí'}
                    </button>
                </div>
            </form>
        </LocationModal>
    );
}
