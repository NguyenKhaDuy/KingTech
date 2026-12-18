import React from 'react';
import { Search, X, Inbox, Loader2, AlertCircle } from 'lucide-react';
import NotificationTypeRow from './NotificationTypeRow';
import NotificationTypePagination from './NotificationTypePagination';
export default function NotificationTypeTable(props) {
    const { filtered, search, setSearch, loading, error } = props;
    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                    <h3 className="font-bold text-slate-800">Danh sách loại thông báo</h3>
                    <p className="text-xs text-slate-500">{filtered.length} kết quả trên trang hiện tại</p>
                </div>
                <div className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 sm:w-80">
                    <Search size={17} className="text-slate-400" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm loại hoặc mô tả..."
                        className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    />
                    {search && (
                        <button aria-label="Xóa tìm kiếm" onClick={() => setSearch('')}>
                            <X size={16} />
                        </button>
                    )}
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            {['Loại thông báo', 'Mô tả', 'Ngày tạo', 'Thao tác'].map((h, i) => (
                                <th key={h} className={`px-5 py-4 ${i === 3 ? 'text-center' : 'text-left'}`}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading || error || !filtered.length ? (
                            <tr>
                                <td colSpan={4} className="py-16 text-center text-slate-500">
                                    <div className="flex flex-col items-center gap-3">
                                        {loading ? (
                                            <Loader2 className="animate-spin text-orange-500" />
                                        ) : error ? (
                                            <AlertCircle className="text-red-500" />
                                        ) : (
                                            <Inbox size={32} />
                                        )}
                                        <span>
                                            {loading ? 'Đang tải dữ liệu...' : error || 'Không có dữ liệu phù hợp'}
                                        </span>
                                        {error && !loading && (
                                            <button
                                                onClick={() => props.loadData(props.page)}
                                                className="text-orange-600"
                                            >
                                                Thử lại
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filtered.map((item) => <NotificationTypeRow key={item.id} {...props} item={item} />)
                        )}
                    </tbody>
                </table>
            </div>
            <NotificationTypePagination {...props} />
        </div>
    );
}
