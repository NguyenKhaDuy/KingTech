import React from 'react';
import { Loader2, Inbox, AlertCircle } from 'lucide-react';
import StatusRow from './StatusRow';
export default function StatusTable(s) {
    const { loading, error, filtered, loadData, page } = s;
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                        {['ID', 'Tên trạng thái', 'Mô tả', 'Ngày tạo', 'Thao tác'].map((x, i) => (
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
                                    {loading ? 'Đang tải trạng thái...' : error || 'Không có trạng thái phù hợp'}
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
                            <StatusRow key={item.id_status} {...s} item={item} index={s.statuses.indexOf(item)} />
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
