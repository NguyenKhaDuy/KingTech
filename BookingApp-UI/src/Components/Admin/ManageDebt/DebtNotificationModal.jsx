import { BellRing, Send, LoaderCircle } from 'lucide-react';
import DebtModal from './DebtModal';
import DebtStatusBadge from './DebtStatusBadge';
import { money, debtAmount } from './debtUtils';
export default function DebtNotificationModal({ item, onClose, onConfirm, sending }) {
    return (
        <DebtModal title="Gửi thông báo công nợ" onClose={onClose} busy={sending}>
            <div className="flex flex-col items-center gap-3 text-center">
                <div className="rounded-full bg-orange-50 p-4 text-orange-600">
                    <BellRing size={28} />
                </div>
                <p className="text-sm text-slate-600">
                    Bạn có muốn gửi thông báo nhắc thanh toán công nợ cho{' '}
                    <strong>{item.full_name || 'kỹ thuật viên này'}</strong>?
                </p>
            </div>
            <div className="my-5 rounded-xl bg-slate-50 p-4 text-center">
                <p className="text-sm text-slate-500">Công nợ hiện tại</p>
                <p className="text-2xl font-bold text-red-600">{money(debtAmount(item))}</p>
                <div className="mt-3">
                    <DebtStatusBadge item={item} />
                </div>
            </div>
            <div className="flex gap-3">
                <button
                    disabled={sending}
                    onClick={onClose}
                    className="flex-1 rounded-xl bg-slate-100 py-3 font-semibold text-slate-600 disabled:opacity-50"
                >
                    Hủy
                </button>
                <button
                    disabled={sending}
                    onClick={onConfirm}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                    {sending ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />}{' '}
                    {sending ? 'Đang gửi...' : 'Gửi thông báo'}
                </button>
            </div>
        </DebtModal>
    );
}
