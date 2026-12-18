import { Users, Loader2 } from 'lucide-react';
import CustomerRow from './CustomerRow.jsx';

export default function CustomerTable({ loading, error, filtered, openDetail }) {
    return (
        <div className="w-full min-w-0 overflow-x-auto">
            <table className="w-full min-w-[760px] table-fixed text-left text-sm">
                <colgroup>
                    <col style={{ width: '32%' }} />
                    <col style={{ width: '30%' }} />
                    <col style={{ width: '23%' }} />
                    <col style={{ width: '15%' }} />
                </colgroup>
                <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                        {['Khách hàng', 'Liên hệ', 'Trạng thái tài khoản', 'Thao tác'].map((label) => (
                            <th key={label} className="px-5 py-4">
                                {label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {loading ? (
                        <tr>
                            <td colSpan={4} className="py-20 text-center text-slate-500">
                                <Loader2 className="mx-auto mb-2 animate-spin text-orange-500" />
                                Đang tải khách hàng...
                            </td>
                        </tr>
                    ) : error ? (
                        <tr>
                            <td colSpan={4} className="py-12 text-center text-slate-500">
                                Không thể tải danh sách khách hàng.
                            </td>
                        </tr>
                    ) : !filtered.length ? (
                        <tr>
                            <td colSpan={4} className="py-20 text-center text-slate-500">
                                <Users className="mx-auto mb-2 text-orange-300" size={36} />
                                Không tìm thấy khách hàng
                            </td>
                        </tr>
                    ) : (
                        filtered.map((c) => <CustomerRow key={c.id_user} c={c} openDetail={openDetail} />)
                    )}
                </tbody>
            </table>
        </div>
    );
}
