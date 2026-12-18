import {
    Eye,
    Pencil,
    Trash2,
    Mail,
    Phone,
} from 'lucide-react';
import { getStaffRoles, getStaffStatusName, formatDate } from "./staffUtils";
import Avatar from "./Avatar";
import StatusBadge from "./StatusBadge";
export default function StaffRow({staff, staffStatuses, detailLoading, onView, onEdit, onDelete}) {
return (
                            <tr key={staff.id_user} className="transition hover:bg-orange-50/30">
                                <td className="px-3 py-4">
                                    <div className="flex min-w-0 items-center gap-2">
                                        <Avatar staff={staff} size="md" />

                                        <div className="min-w-0 flex-1">
                                            <p className="break-words text-sm font-semibold text-slate-900">
                                                {staff.full_name}
                                            </p>

                                            <p className="mt-1 max-w-full truncate text-xs text-slate-400">
                                                {staff.idStaff || staff.id_staff || staff.id_user}
                                            </p>
                                        </div>
                                    </div>
                                </td>

                                <td className="px-3 py-4">
                                    <div className="flex min-w-0 items-start gap-1 text-xs text-slate-600">
                                        <Mail size={14} className="shrink-0 text-slate-400" />

                                        <span className="min-w-0 break-all" title={staff.email}>
                                            {staff.email || '---'}
                                        </span>
                                    </div>

                                    <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                                        <Phone size={13} className="shrink-0 text-slate-400" />

                                        {staff.phone_number || '---'}
                                    </div>
                                </td>

                                <td className="px-3 py-4">
                                    <p className="break-words text-xs font-semibold text-slate-700">
                                        {staff.position || '---'}
                                    </p>

                                    <p className="mt-1 break-words text-xs text-slate-500">
                                        {staff.department || '---'}
                                    </p>
                                </td>

                                <td className="break-words px-3 py-4 text-sm text-slate-600">
                                    {formatDate(staff.hiredAt || staff.hired_at)}
                                </td>

                                <td className="px-3 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {getStaffRoles(staff).length ? (
                                            getStaffRoles(staff).map((role) => (
                                                <span
                                                    key={role.id_role}
                                                    className="break-all rounded-md bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-700"
                                                >
                                                    {role.role_name}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="text-xs text-slate-400">Chưa có quyền</span>
                                        )}
                                    </div>
                                </td>

                                <td className="px-3 py-4">
                                    <span className="inline-block max-w-full whitespace-normal break-words rounded-md bg-blue-50 px-2 py-1 text-xs font-medium leading-snug text-blue-700">
                                        {getStaffStatusName(staff, staffStatuses)}
                                    </span>
                                </td>
                                <td className="px-3 py-4">
                                    <StatusBadge status={staff.statusAccount} />
                                </td>

                                <td className="px-3 py-4">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <button
                                            title="Xem chi tiết"
                                            disabled={detailLoading}
                                            onClick={() => onView(staff)}
                                            className="rounded-xl bg-orange-50 p-2 text-orange-600 transition hover:bg-orange-100 disabled:opacity-50"
                                        >
                                            <Eye size={15} />
                                        </button>

                                        <button
                                            title="Chỉnh sửa"
                                            disabled={detailLoading}
                                            onClick={() => onEdit(staff)}
                                            className="rounded-xl bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100 disabled:opacity-50"
                                        >
                                            <Pencil size={15} />
                                        </button>

                                        <button
                                            title="Xóa nhân viên"
                                            onClick={() => onDelete(staff)}
                                            className="rounded-xl bg-red-50 p-2 text-red-500 transition hover:bg-red-100"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
);
}
