import React from 'react';
import { Edit3, Trash2, MapPin, Inbox, Loader2, UserRound } from 'lucide-react';
export default function LocationTable({ loading, filtered, openModal, handleDelete, error, loadData, page }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        {['Quận/Huyện', 'Phường/Xã', 'Tỉnh/TP', 'Nhân viên', 'Thao tác'].map((x) => (
                            <th key={x} className="px-5 py-4 last:text-center">
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {loading || error || !filtered.length ? (
                        <tr>
                            <td colSpan={5} className="py-12 text-center text-slate-500">
                                <div className="flex flex-col items-center gap-3">
                                    {loading ? <Loader2 className="animate-spin text-orange-500" /> : <Inbox />}
                                    {loading ? 'Đang tải...' : error || 'Không có vị trí phù hợp'}
                                    {error && !loading && (
                                        <button onClick={() => loadData(page)} className="text-orange-600">
                                            Thử lại
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filtered.map((x) => (
                            <tr key={x.id_location} className="border-b border-slate-100 hover:bg-slate-50">
                                <td className="px-5 py-4">{x.district || '—'}</td>
                                <td className="px-5 py-4 font-semibold text-slate-800">{x.ward || '—'}</td>
                                <td className="px-5 py-4">
                                    <span className="inline-flex items-center gap-2">
                                        <MapPin size={16} className="text-orange-500" />
                                        {x.conscious || '—'}
                                    </span>
                                </td>
                                <td className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="shrink-0 rounded-full bg-orange-50 p-2 text-orange-600">
                                            <UserRound size={18} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-semibold text-slate-800">
                                                {x.staffName || 'Chưa có thông tin'}
                                            </p>
                                            <p
                                                className="max-w-[180px] truncate text-xs text-slate-500"
                                                title={x.idStaff || ''}
                                            >
                                                {x.idStaff || '—'}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-5 py-4">
                                    <div className="flex justify-center gap-2">
                                        <button
                                            aria-label="Chỉnh sửa"
                                            onClick={() => openModal(x)}
                                            className="rounded-lg bg-orange-50 p-2 text-orange-600 hover:bg-orange-100"
                                        >
                                            <Edit3 size={17} />
                                        </button>
                                        <button
                                            aria-label="Xóa"
                                            onClick={() => handleDelete(x.id_location)}
                                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
