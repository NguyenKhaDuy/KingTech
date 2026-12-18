import React from 'react';
import { MessageSquare, X } from 'lucide-react';
export default function FeedbackDetailHeader({ loadingDetail, sending, setSelected, setReply }) {
    return (
        <div className="flex items-center gap-3 border-b border-slate-200 bg-white p-5">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                <MessageSquare size={23} />
            </div>
            <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800">Chi tiết phản hồi</h3>
                <p className="text-xs text-slate-500">Thông tin và xử lý phản hồi khách hàng</p>
            </div>
            <button
                aria-label="Đóng"
                disabled={sending || loadingDetail}
                onClick={() => {
                    setSelected(null);
                    setReply('');
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
            >
                <X size={20} />
            </button>
        </div>
    );
}
