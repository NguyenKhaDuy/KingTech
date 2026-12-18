import React from 'react';
import { Inbox, Loader2, Layers } from 'lucide-react';
import LevelRow from './LevelRow';
export default function LevelTable({ levels, handleEdit, setConfirmDeleteId, loading }) {
    return (
        <section>
            <div className="flex items-center gap-3 border-b border-slate-100 p-5">
                <span className="rounded-lg bg-orange-50 p-2.5 text-orange-500">
                    <Layers size={20} />
                </span>
                <div>
                    <h3 className="font-bold text-slate-800">Danh sách cấp bậc</h3>
                    <p className="text-xs text-slate-500">{levels.length} cấp bậc trên trang hiện tại</p>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                            {['ID', 'Cấp bậc', 'Mô tả', 'Ngày tạo', 'Ngày cập nhật', 'Thao tác'].map((label, i) => (
                                <th key={label} className={`px-5 py-4 font-semibold ${i === 5 ? 'text-center' : ''}`}>
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {levels.length ? (
                            levels.map((lv) => (
                                <LevelRow key={lv.id_level} {...{ lv, handleEdit, setConfirmDeleteId, loading }} />
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="py-16 text-center text-slate-500">
                                    <div className="flex flex-col items-center gap-3">
                                        {loading ? (
                                            <Loader2 className="animate-spin text-orange-500" size={32} />
                                        ) : (
                                            <Inbox size={36} className="text-slate-300" />
                                        )}
                                        {loading ? 'Đang tải dữ liệu...' : 'Chưa có cấp bậc nào'}
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
