import React from 'react';
import useManagePromotion from './useManagePromotion';
import PromotionHeader from './PromotionHeader';
import PromotionStats from './PromotionStats';
import PromotionToolbar from './PromotionToolbar';
import PromotionTable from './PromotionTable';
import PromotionPagination from './PromotionPagination';
import PromotionForm from './PromotionForm';
import DeletePromotionModal from './DeletePromotionModal';
import PromotionModal from './PromotionModal';
import PromotionDetail from './PromotionDetail';
export default function ManagePromotion() {
    const s = useManagePromotion();
    return (
        <div className="min-h-screen min-w-0 bg-slate-50 p-4 text-slate-800 md:p-6">
            <PromotionHeader {...s} />
            <PromotionStats {...s} />
            {s.statusError && (
                <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                    {s.statusError}{' '}
                    <button onClick={() => s.refresh((n) => n + 1)} className="underline">
                        Thử lại
                    </button>
                </div>
            )}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <PromotionToolbar {...s} />
                <PromotionTable {...s} />
                <PromotionPagination {...s} />
            </section>
            {s.modal && (
                <PromotionModal
                    title={
                        {
                            add: 'Thêm khuyến mãi',
                            edit: 'Chỉnh sửa khuyến mãi',
                            detail: 'Chi tiết khuyến mãi',
                            delete: 'Xác nhận xóa',
                        }[s.modal.type]
                    }
                    onClose={s.close}
                    busy={s.busy}
                    compact={s.modal.type === 'delete'}
                >
                    {s.modal.type === 'detail' ? (
                        <PromotionDetail item={s.modal.item} />
                    ) : s.modal.type === 'delete' ? (
                        <DeletePromotionModal {...s} />
                    ) : (
                        <PromotionForm {...s} item={s.modal.item} onSave={s.mutate} onClose={s.close} />
                    )}
                </PromotionModal>
            )}
        </div>
    );
}
