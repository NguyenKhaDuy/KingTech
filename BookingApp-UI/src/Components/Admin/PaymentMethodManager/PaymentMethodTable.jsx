import React from 'react';
import { Search, Inbox, Loader2 } from 'lucide-react';
import PaymentMethodRow from './PaymentMethodRow';
export default function PaymentMethodTable({
    filtered = [],
    search,
    setSearch,
    loading,
    error,
    loadData,
    page,
    openEdit,
    openDeleteConfirm,
}) {
    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                    <h3 className="font-bold text-slate-800">Danh sách phương thức</h3>
                    <p className="text-xs text-slate-500">{filtered.length} kết quả trên trang hiện tại</p>
                </div>
                <label className="flex items-center gap-2 rounded-xl border bg-slate-50 px-3 py-2">
                    <Search size={17} className="text-slate-400" />
                    <input
                        className="min-w-0 bg-transparent text-sm outline-none"
                        placeholder="Tìm tên, mã, ID..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </label>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="border-y bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            {['ID', 'Tên phương thức', 'Nhà cung cấp', 'Icon', 'Thao tác'].map((x, i) => (
                                <th key={x} className={'px-5 py-4 ' + (i === 4 ? 'text-center' : '')}>
                                    {x}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading || error || !filtered.length ? (
                            <tr>
                                <td colSpan={5} className="py-12 text-center text-slate-500">
                                    {loading ? (
                                        <>
                                            <Loader2 className="mx-auto mb-2 animate-spin text-orange-500" />
                                            Đang tải...
                                        </>
                                    ) : error ? (
                                        <>
                                            <p className="text-red-600">{error}</p>
                                            <button className="mt-3 text-orange-600" onClick={() => loadData(page)}>
                                                Thử lại
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <Inbox className="mx-auto mb-2" />
                                            Không có dữ liệu phù hợp
                                        </>
                                    )}
                                </td>
                            </tr>
                        ) : (
                            filtered.map((item) => (
                                <PaymentMethodRow key={item.id_method} {...{ item, openEdit, openDeleteConfirm }} />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );
}
