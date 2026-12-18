import React from 'react';
import { Loader2, Shield, AlertCircle } from 'lucide-react';
import RoleRow from './RoleRow';
export default function RoleTable({ filtered, loading, error, loadData, page, ...actions }) {
    if (loading || error || !filtered.length)
        return (
            <div className="flex flex-col items-center gap-3 p-14 text-center text-sm text-slate-500">
                {loading ? (
                    <Loader2 className="animate-spin text-orange-500" />
                ) : error ? (
                    <AlertCircle className="text-red-500" />
                ) : (
                    <Shield />
                )}
                {loading ? 'Đang tải vai trò...' : error || 'Không có vai trò phù hợp.'}
                {!loading && error && (
                    <button className="rounded-lg border px-4 py-2" onClick={() => loadData(page)}>
                        Thử lại
                    </button>
                )}
            </div>
        );
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] table-fixed text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                        <th className="w-[35%] px-5 py-3">ID vai trò</th>
                        <th className="w-[25%] px-5 py-3">Tên vai trò</th>
                        <th className="w-[25%] px-5 py-3">Ngày tạo</th>
                        <th className="px-5 py-3 text-center">Thao tác</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {filtered.map((item) => (
                        <RoleRow key={item.id_role} item={item} {...actions} />
                    ))}
                </tbody>
            </table>
        </div>
    );
}
