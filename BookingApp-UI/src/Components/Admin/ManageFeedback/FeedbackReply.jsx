import React from 'react';
import { Send, CheckCircle2, Loader2 } from 'lucide-react';
import { hasReply } from './feedbackUtils';
export default function FeedbackReply({ selected, reply, setReply, sending, handleReply }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4">
            {hasReply(selected) ? (
                <div className="space-y-2 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                    <h4 className="flex items-center gap-2 font-semibold text-emerald-700">
                        <CheckCircle2 size={19} /> Đã phản hồi
                    </h4>
                    <p className="text-sm text-slate-700">
                        Nhân viên phản hồi: <b>{selected.fullNameStaff || 'Chưa có tên nhân viên'}</b>
                    </p>
                    <p className="break-all text-xs text-slate-500">Mã nhân viên: {selected.idStaff}</p>
                    <p className="text-xs text-emerald-700">Không thể gửi thêm phản hồi.</p>
                </div>
            ) : (
                <>
                    <h4 className="mb-3 font-semibold text-slate-800">Gửi phản hồi cho khách hàng</h4>
                    <textarea
                        aria-label="Nội dung phản hồi"
                        rows={4}
                        value={reply}
                        disabled={sending}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder="Nhập nội dung phản hồi..."
                        className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                    <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500">{reply.length} ký tự</span>
                        <button
                            onClick={handleReply}
                            disabled={sending || !reply.trim()}
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                            {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}{' '}
                            {sending ? 'Đang gửi...' : 'Gửi phản hồi'}
                        </button>
                    </div>
                </>
            )}
        </section>
    );
}
