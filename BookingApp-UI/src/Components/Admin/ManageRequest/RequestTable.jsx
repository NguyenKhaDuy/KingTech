import React from 'react';
import { Inbox, Loader2 } from 'lucide-react';
import RequestRow from './RequestRow.jsx';
export default function RequestTable({ loading, error, reload, filteredRequests, setDetail, setOpen }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-sm">
                <thead className="border-y border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        {[
                            'Mã yêu cầu',
                            'Khách hàng',
                            'Dịch vụ',
                            'Ngày hẹn',
                            'Kỹ thuật viên',
                            'Trạng thái',
                            'Thao tác',
                        ].map((x, i) => (
                            <th key={x} className={`px-4 py-4 ${i === 6 ? 'text-center' : 'text-left'}`}>
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {loading || error || !filteredRequests.length ? (
                        <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-500">
                                {loading ? (
                                    <>
                                        <Loader2 className="mx-auto mb-2 animate-spin text-orange-500" />
                                        Đang tải...
                                    </>
                                ) : error ? (
                                    <>
                                        <p className="text-red-600">{error}</p>
                                        <button onClick={reload} className="mt-3 text-orange-600 underline">
                                            Thử lại
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Inbox className="mx-auto mb-2" />
                                        Không có yêu cầu phù hợp
                                    </>
                                )}
                            </td>
                        </tr>
                    ) : (
                        filteredRequests.map((r) => <RequestRow key={r.id_request} {...{ r, setDetail, setOpen }} />)
                    )}
                </tbody>
            </table>
        </div>
    );
}
