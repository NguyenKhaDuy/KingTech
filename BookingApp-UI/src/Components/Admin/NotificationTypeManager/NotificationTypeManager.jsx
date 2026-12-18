import React from 'react';
import { Bell, Layers, List } from 'lucide-react';
import useNotificationTypeManager from './useNotificationTypeManager';
import NotificationTypeHeader from './NotificationTypeHeader';
import NotificationTypeTable from './NotificationTypeTable';
import NotificationTypeFormModal from './NotificationTypeFormModal';
import DeleteNotificationTypeModal from './DeleteNotificationTypeModal';
export default function NotificationTypeManager() {
    const state = useNotificationTypeManager();
    return (
        <div className="min-h-screen space-y-5 bg-slate-50 p-4 md:p-6">
            <NotificationTypeHeader {...state} />
            <div className="grid gap-4 sm:grid-cols-3">
                {[
                    [Bell, 'Loại trên trang', state.data.length],
                    [List, 'Kết quả tìm kiếm', state.filtered.length],
                    [Layers, 'Tổng số trang', state.totalPages],
                ].map(([Icon, label, value]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                            <Icon size={22} />
                        </div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-1 text-3xl font-bold text-slate-800">{state.loading ? '—' : value}</p>
                    </div>
                ))}
            </div>
            <NotificationTypeTable {...state} />
            {state.modalOpen && <NotificationTypeFormModal {...state} />}
            {state.confirmDelete.open && <DeleteNotificationTypeModal {...state} />}
        </div>
    );
}
