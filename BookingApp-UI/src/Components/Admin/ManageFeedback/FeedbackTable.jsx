import React from 'react';
import { Inbox } from 'lucide-react';
import FeedbackRow from './FeedbackRow';
export default function FeedbackTable({ requests, openDetail, loading }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        {[
                            'Mã phản hồi',
                            'Mã yêu cầu',
                            'Khách hàng',
                            'Kỹ thuật viên',
                            'Trạng thái',
                            'Nhân viên xử lý',
                            'Thao tác',
                        ].map((x) => (
                            <th key={x} className="px-4 py-3 font-semibold">
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {requests.length ? (
                        requests.map((r) => <FeedbackRow key={r.id_feedback} r={r} openDetail={openDetail} />)
                    ) : (
                        <tr>
                            <td colSpan={7} className="py-14 text-center text-slate-400">
                                <Inbox className="mx-auto mb-2" size={32} />
                                {loading ? 'Đang tải...' : 'Không có phản hồi phù hợp'}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
