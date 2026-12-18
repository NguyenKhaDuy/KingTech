import React from 'react';
import { Loader2, Inbox, AlertCircle } from 'lucide-react';
import ServiceRow from './ServiceRow';
export default function ServiceTable(s) {
    const { loading, error, filtered, loadData, page } = s;
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                        {['STT', 'Hình ảnh', 'Tên dịch vụ / ID', 'Ngày tạo', 'Thao tác'].map((x, i) => (
                            <th key={x} className={`px-4 py-3 font-semibold ${i === 4 ? 'text-center' : ''}`}>
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {loading || error || !filtered.length ? (
                        <tr>
                            <td colSpan={5}>
                                <div className="flex flex-col items-center gap-3 py-14 text-slate-500">
                                    {loading ? (
                                        <Loader2 className="animate-spin text-orange-500" />
                                    ) : error ? (
                                        <AlertCircle />
                                    ) : (
                                        <Inbox />
                                    )}
                                    {loading ? 'Đang tải dịch vụ...' : error || 'Không có dịch vụ phù hợp'}
                                    {error && (
                                        <button className="rounded-lg border px-4 py-2" onClick={() => loadData(page)}>
                                            Thử lại
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filtered.map((item) => (
                            <ServiceRow key={item.id_service} {...s} item={item} index={s.services.indexOf(item)} />
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
