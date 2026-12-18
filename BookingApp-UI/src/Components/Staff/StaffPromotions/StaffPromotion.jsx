import React from 'react';
import useStaffPromotion from './useStaffPromotion';
import PromotionHeader from './PromotionHeader';
import PromotionStats from './PromotionStats';
import PromotionToolbar from './PromotionToolbar';
import PromotionTable from './PromotionTable';
import PromotionPagination from './PromotionPagination';
import PromotionError from './PromotionError';
import PromotionFormModal from './PromotionFormModal';
import PromotionDetailModal from './PromotionDetailModal';
export default function StaffPromotion({ staffId } = {}) {
    const state = useStaffPromotion(staffId);
    return (
        <main className="min-w-0 space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-10">
            <PromotionHeader {...state} />
            <PromotionStats {...state} />
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <PromotionToolbar {...state} />
                <PromotionError {...state} />
                <PromotionTable {...state} />
                <PromotionPagination {...state} />
            </section>
            {state.modal === 'detail' && <PromotionDetailModal {...state} />}
            {['create', 'edit'].includes(state.modal) && <PromotionFormModal {...state} />}
        </main>
    );
}
