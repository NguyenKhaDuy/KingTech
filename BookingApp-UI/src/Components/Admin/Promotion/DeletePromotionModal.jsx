import React from 'react';
import { Trash2 } from 'lucide-react';
import { button } from './promotionUtils';
export default function DeletePromotionModal({ modal, busy, close, mutate }) {
    return (
        <div className="space-y-4">
            <div className="inline-flex rounded-xl bg-red-100 p-3 text-red-600">
                <Trash2 size={25} />
            </div>
            <h3 className="text-lg font-bold">Xóa chương trình khuyến mãi?</h3>
            <p className="text-sm text-slate-600">Hành động này có thể không hoàn tác được.</p>
            <p className="break-words rounded-xl bg-red-50 p-3 font-semibold text-red-700">{modal.item.name}</p>
            <div className="flex justify-end gap-2">
                <button disabled={busy} className={button + ' bg-white'} onClick={close}>
                    Hủy
                </button>
                <button disabled={busy} className={button + ' !bg-red-600 !text-white'} onClick={() => mutate()}>
                    {busy ? 'Đang xóa...' : 'Xác nhận xóa'}
                </button>
            </div>
        </div>
    );
}
