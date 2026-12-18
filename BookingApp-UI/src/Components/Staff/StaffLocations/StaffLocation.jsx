import React from 'react';
import useStaffLocation from './useStaffLocation';
import LocationHeader from './LocationHeader';
import LocationStats from './LocationStats';
import LocationToolbar from './LocationToolbar';
import LocationTable from './LocationTable';
import LocationPagination from './LocationPagination';
import LocationError from './LocationError';
import LocationDetailModal from './LocationDetailModal';
import LocationFormModal from './LocationFormModal';
export default function StaffLocation({ staffId } = {}) {
    const state = useStaffLocation(staffId);
    return (
        <main className="min-w-0 space-y-5 bg-slate-50 p-4 sm:p-6">
            <LocationHeader {...state} />
            <LocationStats {...state} />
            {state.notice && (
                <div
                    role="status"
                    className="flex justify-between rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700"
                >
                    {state.notice}
                    <button onClick={() => state.setNotice('')}>Đóng</button>
                </div>
            )}
            <section className="space-y-4 rounded-2xl border bg-white p-4 shadow-sm">
                <LocationToolbar {...state} />
                <LocationError {...state} />
                <LocationTable {...state} />
                <LocationPagination {...state} />
            </section>
            {state.modal === 'detail' && <LocationDetailModal {...state} />}
            {['create', 'edit'].includes(state.modal) && <LocationFormModal {...state} />}
        </main>
    );
}
