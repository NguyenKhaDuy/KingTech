import {
    Pencil,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    BriefcaseBusiness,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { getStaffRoles, getStaffStatusName} from "./staffUtils";
import Modal from "./Modal";
import Avatar from "./Avatar";
import StatusBadge from "./StatusBadge";
export default function StaffDetailModal({ staff, staffStatuses, onClose, onEdit }) {
    const roles = getStaffRoles(staff);
    const genderLabels = {
        MALE: 'Nam',
        FEMALE: 'Nữ',
        OTHER: 'Khác',
    };

    const personalInfo = [
        {
            label: 'Email',
            value: staff.email,
            icon: Mail,
        },
        {
            label: 'Số điện thoại',
            value: staff.phone_number,
            icon: Phone,
        },
        {
            label: 'Ngày sinh',
            value: staff.dob,
            icon: CalendarDays,
        },
        {
            label: 'Giới tính',
            value: genderLabels[staff.gender] || staff.gender,
            icon: UserRound,
        },
        {
            label: 'Địa chỉ',
            value: staff.address,
            icon: MapPin,
        },
    ];

    const workInfo = [
        {
            label: 'Mã nhân viên',
            value: staff.id_user,
        },
        {
            label: 'Chức vụ',
            value: staff.position,
        },
        {
            label: 'Bộ phận',
            value: staff.department,
        },
        {
            label: 'Ngày vào làm',
            value: staff.hiredAt || staff.hired_at,
        },
        {
            label: 'Trạng thái nhân viên',
            value: getStaffStatusName(staff, staffStatuses),
        },
        {
            label: 'Ngày tạo',
            value: staff.createdAt,
        },
        {
            label: 'Cập nhật lần cuối',
            value: staff.updatedAt,
        },
    ];

    return (
        <Modal
            title="Chi tiết nhân viên"
            subtitle="Thông tin hồ sơ và tài khoản"
            icon={UserRound}
            onClose={onClose}
            maxWidth="max-w-3xl"
        >
            <div className="min-h-0 overflow-y-auto overflow-x-hidden bg-slate-50 p-5 backdrop-blur-sm">
                <div className="mb-6 flex flex-col items-center gap-5 rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 to-white p-6 sm:flex-row">
                    <Avatar staff={staff} size="lg" />

                    <div className="min-w-0 flex-1 text-center sm:text-left">
                        <h2 className="text-2xl font-bold text-slate-900">{staff.full_name}</h2>

                        <p className="mt-1 text-sm font-medium text-slate-500">{staff.position || 'Nhân viên'}</p>

                        <div className="mt-3">
                            <StatusBadge status={staff.statusAccount} />
                        </div>
                    </div>
                </div>

                <h3 className="mb-4 flex items-center gap-2 font-bold text-slate-800">
                    <UserRound size={18} className="text-orange-500" />
                    Thông tin cá nhân
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {personalInfo.map((item) => {
                        const Icon = item.icon;

                        return (
                            <div
                                key={item.label}
                                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
                            >
                                <Icon size={19} className="mt-1 shrink-0 text-slate-400" />

                                <div className="min-w-0">
                                    <p className="text-xs text-slate-500">{item.label}</p>

                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                        {item.value || 'Chưa cập nhật'}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <h3 className="mb-4 mt-7 flex items-center gap-2 font-bold text-slate-800">
                    <BriefcaseBusiness size={18} className="text-orange-500" />
                    Thông tin công việc
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {workInfo.map((item) => (
                        <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-4">
                            <p className="text-xs text-slate-500">{item.label}</p>

                            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                {item.value || 'Chưa cập nhật'}
                            </p>
                        </div>
                    ))}
                </div>
                <h3 className="mb-4 mt-7 flex items-center gap-2 font-bold text-slate-800">
                    <ShieldCheck size={18} className="text-orange-500" />
                    Quyền tài khoản ({roles.length})
                </h3>
                {roles.length === 0 ? (
                    <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500">
                        Không có thông tin quyền tài khoản.
                    </p>
                ) : (
                    <div className="space-y-3">
                        {roles.map((role, index) => (
                            <div
                                key={role.id_role || index}
                                className="rounded-xl border border-orange-100 bg-orange-50/40 p-4"
                            >
                                <div className="mb-3 flex items-center gap-2">
                                    <ShieldCheck size={18} className="shrink-0 text-orange-600" />
                                    <span className="break-all font-bold text-orange-700">
                                        {role.role_name || 'Chưa cập nhật'}
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {[
                                        { label: 'Mã quyền', value: role.id_role },
                                        { label: 'Tên quyền', value: role.role_name },
                                        { label: 'Ngày tạo quyền', value: role.created_at },
                                        { label: 'Cập nhật quyền', value: role.updated_at },
                                    ].map((item) => (
                                        <div key={item.label} className="min-w-0">
                                            <p className="text-xs text-slate-500">{item.label}</p>
                                            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                                {item.value || 'Chưa cập nhật'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
                <button
                    onClick={onClose}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600"
                >
                    Đóng
                </button>

                <button
                    onClick={() => onEdit(staff)}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                >
                    <Pencil size={16} />
                    Chỉnh sửa
                </button>
            </div>
        </Modal>
    );
}
