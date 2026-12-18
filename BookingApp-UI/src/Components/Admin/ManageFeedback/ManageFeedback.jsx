import React, { useState } from 'react';
import { MessageSquare, CheckCircle2, Clock, Search } from 'lucide-react';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import useManageFeedback from './useManageFeedback';
import FeedbackHeader from './FeedbackHeader';
import FeedbackTable from './FeedbackTable';
import FeedbackPagination from './FeedbackPagination';
import FeedbackDetailModal from './FeedbackDetailModal';
import { hasReply } from './feedbackUtils';
export default function ManageFeedback() {
    const state = useManageFeedback();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('ALL');
    const done = state.requests.filter(hasReply).length;
    const filtered = state.requests.filter(
        (r) =>
            (filter === 'ALL' || hasReply(r) === (filter === 'REPLIED')) &&
            [r.id_feedback, r.id_request, r.name_customer, r.name_techinician, r.fullNameStaff].some((v) =>
                String(v ?? '')
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
            ),
    );
    return (
        <div className="min-h-screen w-full min-w-0 space-y-5 bg-slate-50 p-4 md:p-6">
            <FeedbackHeader {...state} />
            <div className="grid gap-4 sm:grid-cols-3">
                {[
                    {
                        label: 'Phản hồi trên trang',
                        value: state.requests.length,
                        Icon: MessageSquare,
                        color: 'bg-orange-50 text-orange-600',
                    },
                    {
                        label: 'Đã phản hồi trên trang',
                        value: done,
                        Icon: CheckCircle2,
                        color: 'bg-emerald-50 text-emerald-600',
                    },
                    {
                        label: 'Chờ phản hồi trên trang',
                        value: state.requests.length - done,
                        Icon: Clock,
                        color: 'bg-amber-50 text-amber-600',
                    },
                ].map(({ label, value, Icon, color }) => (
                    <div
                        key={label}
                        className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"
                    >
                        <div>
                            <p className="text-sm text-slate-500">{label}</p>
                            <p className="mt-2 text-3xl font-bold text-slate-800">{value}</p>
                        </div>
                        <div className={'rounded-xl p-3 ' + color}>
                            <Icon size={24} />
                        </div>
                    </div>
                ))}
            </div>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="space-y-3 p-5">
                    <h3 className="font-bold text-slate-800">
                        Danh sách phản hồi{' '}
                        <span className="text-sm font-normal text-slate-500">({filtered.length})</span>
                    </h3>
                    <div className="flex flex-wrap gap-3">
                        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3">
                            <Search size={17} className="text-slate-400" />
                            <input
                                aria-label="Tìm phản hồi"
                                className="w-full min-w-0 py-2.5 text-sm outline-none"
                                placeholder="Tìm mã, khách hàng, kỹ thuật viên..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                        <select
                            aria-label="Trạng thái"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                        >
                            <option value="ALL">Tất cả trạng thái</option>
                            <option value="REPLIED">Đã phản hồi</option>
                            <option value="PENDING">Chưa phản hồi</option>
                        </select>
                    </div>
                </div>
                <FeedbackTable {...state} requests={filtered} />
                <FeedbackPagination {...state} />
            </section>
            {(state.selected || state.loadingDetail) && <FeedbackDetailModal {...state} />}
            <LoadingOverlay show={state.loading} />
        </div>
    );
}
