import {
    Users,
    Loader2,
} from 'lucide-react';
import StaffRow from "./StaffRow";
export default function StaffTable({ staffs, staffStatuses, loading, onView, onEdit, onDelete, detailLoading }) {
    const columns = [
        'Nhân viên',
        'Liên hệ',
        'Chức vụ / Bộ phận',
        'Ngày vào làm',
        'Quyền',
        'Trạng thái nhân viên',
        'Trạng thái tài khoản',
        'Thao tác',
    ];

    return (
        <div className="w-full min-w-0 max-w-full overflow-x-auto">
            <table className="w-full min-w-[1180px] table-fixed text-left">
                <colgroup>
                    {['17%', '18%', '13%', '10%', '9%', '12%', '11%', '10%'].map((width, index) => (
                        <col key={index} style={{ width }} />
                    ))}
                </colgroup>
                <thead className="border-y border-slate-100 bg-slate-50/80">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column}
                                className="break-words px-3 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                            >
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                    {loading ? (
                        <tr>
                            <td colSpan={8}>
                                <div className="flex flex-col items-center justify-center py-20">
                                    <Loader2 size={32} className="animate-spin text-orange-500" />

                                    <p className="mt-3 text-sm text-slate-500">Đang tải danh sách nhân viên...</p>
                                </div>
                            </td>
                        </tr>
                    ) : staffs.length === 0 ? (
                        <tr>
                            <td colSpan={8}>
                                <div className="flex flex-col items-center justify-center py-20">
                                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
                                        <Users size={35} className="shrink-0 text-slate-400" />
                                    </div>

                                    <h3 className="mt-4 font-semibold text-slate-800">Không tìm thấy nhân viên</h3>

                                    <p className="mt-1 text-sm text-slate-400">
                                        Hãy thay đổi bộ lọc hoặc thêm nhân viên mới.
                                    </p>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        staffs.map((staff) => (
<StaffRow key={staff.id_user} {...{staff, staffStatuses, detailLoading, onView, onEdit, onDelete}} />
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
