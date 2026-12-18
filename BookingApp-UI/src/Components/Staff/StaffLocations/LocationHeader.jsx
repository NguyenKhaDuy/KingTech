import React from 'react';
import { MapPin, Plus, RefreshCw } from 'lucide-react';
export default function LocationHeader({ openCreate, refresh, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                    <MapPin size={28} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / VẬN HÀNH</p>
                    <h1 className="text-2xl font-bold text-slate-900">Quản lý vị trí</h1>
                    <p className="text-sm text-slate-500">Quản lý khu vực cung cấp dịch vụ</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button
                    disabled={loading}
                    onClick={refresh}
                    className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
                >
                    <Plus size={18} /> Thêm vị trí
                </button>
            </div>
        </div>
    );
}
