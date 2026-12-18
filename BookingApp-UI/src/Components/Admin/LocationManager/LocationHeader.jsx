import React from 'react';
import { MapPin, Plus, RefreshCw } from 'lucide-react';
export default function LocationHeader({ openModal, loadData, page, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <MapPin size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / QUẢN TRỊ</p>
                    <h2 className="text-2xl font-bold text-slate-800">Quản lý vị trí</h2>
                    <p className="text-sm text-slate-500">Quản lý khu vực cung cấp dịch vụ.</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={() => loadData(page)}
                    className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm disabled:opacity-50"
                >
                    <RefreshCw size={16} /> Làm mới
                </button>
                <button
                    disabled={loading}
                    onClick={() => openModal()}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    <Plus size={18} /> Thêm vị trí
                </button>
            </div>
        </div>
    );
}
