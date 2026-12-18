import React, { useEffect, useRef } from 'react';
import { Inbox, Loader2, AlertCircle } from 'lucide-react';
import OtpRow from './OtpRow';
export default function OtpTable({
    filtered,
    selectedKeys,
    toggleSelectAll,
    toggleSelectOne,
    loading,
    deleting,
    error,
    refresh,
}) {
    const keys = filtered.filter((x) => x.canDelete).map((x) => x.rowKey);
    const all = keys.length > 0 && keys.every((k) => selectedKeys.includes(k));
    const some = keys.some((k) => selectedKeys.includes(k));
    const ref = useRef(null);
    useEffect(() => {
        if (ref.current) ref.current.indeterminate = some && !all;
    }, [some, all]);
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                        <th className="p-4 text-center">
                            <input
                                ref={ref}
                                type="checkbox"
                                aria-label="Chọn tất cả OTP hợp lệ đang hiển thị"
                                checked={all}
                                disabled={!keys.length || loading || deleting}
                                onChange={toggleSelectAll}
                                className="h-4 w-4 accent-orange-500"
                            />
                        </th>
                        {['Người dùng', 'Mã OTP', 'Trạng thái', 'Hết hạn', 'Ngày tạo'].map((x) => (
                            <th key={x} className="px-4 py-3">
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {loading || error || !filtered.length ? (
                        <tr>
                            <td colSpan={6} className="p-12 text-center text-slate-500">
                                <div className="flex flex-col items-center gap-2">
                                    {loading ? (
                                        <Loader2 className="animate-spin text-orange-500" />
                                    ) : error ? (
                                        <AlertCircle className="text-red-500" />
                                    ) : (
                                        <Inbox />
                                    )}
                                    {loading ? 'Đang tải dữ liệu...' : error || 'Không có OTP phù hợp'}
                                    {error && !loading && (
                                        <button onClick={refresh} className="text-orange-600">
                                            Thử lại
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filtered.map((item) => (
                            <OtpRow key={item.rowKey} {...{ item, selectedKeys, toggleSelectOne, deleting }} />
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
