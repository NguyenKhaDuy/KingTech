import React from 'react';
import { Bell, Layers, FileText } from 'lucide-react';
import useNotificationManager from './useNotificationManager.js';
import NotificationHeader from './NotificationHeader.jsx';
import NotificationSendForm from './NotificationSendForm.jsx';
import NotificationTable from './NotificationTable.jsx';
import NotificationFormModal from './NotificationFormModal.jsx';
import NotificationDetailModal from './NotificationDetailModal.jsx';
import DeleteNotificationModal from './DeleteNotificationModal.jsx';
export default function NotificationManager() {
    const state = useNotificationManager();
    return (
        <div className="min-h-screen min-w-0 space-y-5 bg-slate-50 p-4 md:p-6">
            <NotificationHeader {...state} />
            <div className="grid gap-4 sm:grid-cols-3">
                {[
                    [Bell, 'Thông báo trên trang', state.data.length],
                    [FileText, 'Loại thông báo', state.types.length],
                    [Layers, 'Tổng số trang', state.totalPages],
                ].map(([Icon, label, value]) => (
                    <div key={label} className="rounded-2xl border bg-white p-5">
                        <Icon className="mb-3 text-orange-500" />
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-1 text-3xl font-bold text-slate-800">{value}</p>
                    </div>
                ))}
            </div>
            <NotificationSendForm {...state} form={state.sendForm} setForm={state.setSendForm} />
            <NotificationTable {...state} form={state.sendForm} />
            {state.modalOpen && <NotificationFormModal {...state} />}
            {state.detail && <NotificationDetailModal {...state} />}
            {state.deleteId && <DeleteNotificationModal {...state} />}
        </div>
    );
}
