import { Loader2, Users } from 'lucide-react';
import TechnicianRow from './TechnicianRow.jsx';
export default function TechnicianTable({ filtered, loading, ...actions }) {
    return (
        <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[1050px] table-fixed text-left text-sm">
                <thead className="border-y border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                        {[
                            'Kỹ thuật viên',
                            'Liên hệ',
                            'Trạng thái làm việc',
                            'Tài khoản',
                            'Nhân viên thêm',
                            'Thao tác',
                        ].map((label, i) => (
                            <th
                                key={label}
                                style={{ width: [22, 20, 14, 14, 17, 13][i] + '%' }}
                                className={`px-3 py-4 ${i === 5 ? 'text-center' : ''}`}
                            >
                                {label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {loading ? (
                        <tr>
                            <td colSpan={6} className="py-16 text-center text-slate-500">
                                <Loader2 className="mx-auto mb-3 animate-spin text-orange-500" />
                                Đang tải kỹ thuật viên...
                            </td>
                        </tr>
                    ) : filtered.length ? (
                        filtered.map((t) => <TechnicianRow key={t.id_user} t={t} {...actions} />)
                    ) : (
                        <tr>
                            <td colSpan={6} className="py-16 text-center text-slate-500">
                                <Users className="mx-auto mb-3 text-slate-300" size={36} />
                                Không có kỹ thuật viên phù hợp
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
