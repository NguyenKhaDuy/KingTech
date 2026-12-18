import DebtModal from './DebtModal';
import DebtStatusBadge from './DebtStatusBadge';
import { money, debtAmount } from './debtUtils';
export default function DebtDetailModal({ item, onClose }) {
    return (
        <DebtModal title="Chi tiết công nợ" onClose={onClose}>
            <div className="mb-5 rounded-xl bg-orange-50 p-5">
                <p className="text-sm text-orange-700">Công nợ hiện tại</p>
                <p className="mt-1 text-3xl font-bold text-orange-600">{money(debtAmount(item))}</p>
                <div className="mt-3">
                    <DebtStatusBadge item={item} />
                </div>
            </div>
            <dl className="space-y-3 text-sm">
                {[
                    ['Mã kỹ thuật viên', item.id_technician ?? item.id_user],
                    ['Họ và tên', item.full_name],
                    ['Số điện thoại', item.phone_number],
                    ['Email', item.email],
                    ['Địa chỉ', item.address],
                ].map(([label, value]) => (
                    <div key={label} className="border-b border-slate-100 pb-3">
                        <dt className="text-slate-500">{label}</dt>
                        <dd className="mt-1 break-words font-semibold text-slate-800">{value || 'Chưa cập nhật'}</dd>
                    </div>
                ))}
            </dl>
            <button onClick={onClose} className="mt-5 w-full rounded-xl bg-slate-100 py-3 font-semibold text-slate-700">
                Đóng
            </button>
        </DebtModal>
    );
}
