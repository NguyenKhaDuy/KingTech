import { useState, useEffect } from 'react';
import {
    UserPlus,
    Pencil,
    Mail,
    Phone,
    MapPin,
    BriefcaseBusiness,
    Building2,
    Loader2,
    ShieldCheck,
    UserRound,
    Save,
} from 'lucide-react';
import { EMPTY_FORM, uniqueRoles, getStaffRoles, isActive, getStatusLabel, getStaffStatusId, formatStaffStatus, toInputDate, getErrorMessage } from "./staffUtils";
import Modal from "./Modal";
import FormField from "./FormField";
import apiClient from '../../../../utils/apiClient';
export default function StaffFormModal({ mode, staff, statuses, staffStatuses, onClose, onSuccess, notify }) {
    const editing = mode === 'edit';

    const [form, setForm] = useState(() => {
        if (!editing) {
            return {
                ...EMPTY_FORM,
                statusAccount: statuses.find(isActive) || statuses[0] || '',
            };
        }

        return {
            idStaff: staff.idStaff || staff.id_staff || staff.id_user || staff.idUser || '',
            idRole: getStaffRoles(staff).length === 1 ? getStaffRoles(staff)[0].id_role : '',
            full_name: staff.full_name || '',
            email: staff.email || '',
            phone_number: staff.phone_number || '',
            address: staff.address || '',
            dob: toInputDate(staff.dob),
            gender: { MALE: 'Nam', FEMALE: 'Nữ' }[staff.gender] || staff.gender || '',
            position: staff.position || '',
            department: staff.department || '',
            hiredAt: toInputDate(staff.hiredAt || staff.hired_at),
            statusAccount: staff.statusAccount || '',
            status_id: getStaffStatusId(staff, staffStatuses),
        };
    });

    useEffect(() => {
        if (editing) {
            setForm((previous) =>
                previous.status_id ? previous : { ...previous, status_id: getStaffStatusId(staff, staffStatuses) },
            );
        }
    }, [editing, staff, staffStatuses]);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [roles, setRoles] = useState([]);
    const [loadingRoles, setLoadingRoles] = useState(true);
    const [roleError, setRoleError] = useState('');
    const [roleRetry, setRoleRetry] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setLoadingRoles(true);
        setRoleError('');
        apiClient.get('/admin/role/all', { signal: controller.signal })
            .then(({ data }) => {
                if (controller.signal.aborted) return;
                if (!Array.isArray(data?.data)) throw new Error('Danh sách quyền không hợp lệ');
                const items = uniqueRoles(data.data);
                setRoles(items);
                if (!items.length) setRoleError('Không có quyền nào trong hệ thống.');
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    setRoles([]);
                    setRoleError(getErrorMessage(error));
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoadingRoles(false);
            });
        return () => controller.abort();
    }, [roleRetry]);

    const today = new Date();
    const localToday = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, '0'),
        String(today.getDate()).padStart(2, '0'),
    ].join('-');

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: '',
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!form.full_name.trim()) {
            newErrors.full_name = 'Vui lòng nhập họ và tên';
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            newErrors.email = 'Email không hợp lệ';
        }

        if (!/^(0\d{9}|\+84\d{9})$/.test(form.phone_number.trim())) {
            newErrors.phone_number = 'Số điện thoại không hợp lệ';
        }

        if (!form.address.trim()) {
            newErrors.address = 'Vui lòng nhập địa chỉ';
        }

        if (!form.dob) {
            newErrors.dob = 'Vui lòng chọn ngày sinh';
        } else if (form.dob > localToday) {
            newErrors.dob = 'Ngày sinh không hợp lệ';
        }

        if (!form.gender) {
            newErrors.gender = 'Vui lòng chọn giới tính';
        }

        if (!form.position.trim()) {
            newErrors.position = 'Vui lòng nhập chức vụ';
        }

        if (!form.department.trim()) {
            newErrors.department = 'Vui lòng nhập bộ phận';
        }

        if (!form.hiredAt) {
            newErrors.hiredAt = 'Vui lòng chọn ngày vào làm';
        }

        if (!statuses.includes(form.statusAccount)) {
            newErrors.statusAccount = 'Vui lòng chọn trạng thái';
        }

        if (!staffStatuses.some((item) => String(item.id_status) === String(form.status_id))) {
            newErrors.status_id = 'Vui lòng chọn trạng thái nhân viên';
        }

        if (!roles.some((role) => String(role.id_role) === String(form.idRole))) {
            newErrors.idRole = 'Vui lòng chọn quyền hợp lệ';
        }

        if (editing && !form.idStaff) {
            newErrors.idStaff = 'Không tìm thấy ID nhân viên cần cập nhật';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (loadingRoles || submitting || !validate()) return;

        try {
            setSubmitting(true);

            const payload = {
                full_name: form.full_name.trim(),
                email: form.email.trim(),
                phone_number: form.phone_number.trim(),
                address: form.address.trim(),
                dob: form.dob,
                gender: form.gender,
                position: form.position.trim(),
                department: form.department.trim(),
                hiredAt: form.hiredAt,
                statusAccount: form.statusAccount,
                status_id: form.status_id,
            };

            payload.idRole = form.idRole;

            let response;
            if (editing) {
                payload.idStaff = String(form.idStaff).trim();

                response = await apiClient.put('/admin/staff', payload);
            } else {
                response = await apiClient.post('/admin/register/staff/', payload);
            }

            onSuccess(
                response.data?.message ||
                    (editing
                        ? 'Cập nhật thông tin nhân viên thành công.'
                        : 'Tạo tài khoản nhân viên thành công. Mật khẩu đã được gửi qua email.'),
            );
        } catch (error) {
            notify('error', getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    };

    const commonProps = {
        onChange: handleChange,
    };

    return (
        <Modal
            title={editing ? 'Cập nhật nhân viên' : 'Thêm nhân viên mới'}
            subtitle={
                editing
                    ? 'Chỉnh sửa thông tin và trạng thái tài khoản'
                    : 'Tạo tài khoản nhân viên cho hệ thống KingTech'
            }
            icon={editing ? Pencil : UserPlus}
            onClose={onClose}
            busy={submitting}
        >
            <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 overflow-y-auto overflow-x-hidden bg-slate-50/50 px-5 py-5">
                    {!editing && (
                        <div className="mb-4 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
                            <ShieldCheck size={22} className="shrink-0 text-blue-600" />

                            <div>
                                <p className="text-sm font-semibold text-blue-800">Tự động tạo mật khẩu</p>

                                <p className="mt-1 text-xs leading-relaxed text-blue-600">
                                    Hệ thống sẽ tạo mật khẩu và gửi đến email của nhân viên sau khi đăng ký thành công.
                                </p>
                            </div>
                        </div>
                    )}

                    {errors.idStaff && (
                        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-600">{errors.idStaff}</div>
                    )}

                    <div className="mb-4 flex items-center gap-2">
                        <UserRound size={19} className="text-orange-500" />

                        <h3 className="font-bold text-slate-800">Thông tin cá nhân</h3>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                        <FormField
                            {...commonProps}
                            label="Họ và tên"
                            name="full_name"
                            value={form.full_name}
                            error={errors.full_name}
                            icon={UserRound}
                            placeholder="Nguyễn Văn A"
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Email"
                            name="email"
                            type="email"
                            value={form.email}
                            error={errors.email}
                            icon={Mail}
                            placeholder="example@gmail.com"
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Số điện thoại"
                            name="phone_number"
                            value={form.phone_number}
                            error={errors.phone_number}
                            icon={Phone}
                            placeholder="0901234567"
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Ngày sinh"
                            name="dob"
                            type="date"
                            max={localToday}
                            value={form.dob}
                            error={errors.dob}
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Giới tính"
                            name="gender"
                            value={form.gender}
                            error={errors.gender}
                            options={[
                                {
                                    value: 'Nam',
                                    label: 'Nam',
                                },
                                {
                                    value: 'Nữ',
                                    label: 'Nữ',
                                },
                                {
                                    value: 'OTHER',
                                    label: 'Khác',
                                },
                            ]}
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Địa chỉ"
                            name="address"
                            value={form.address}
                            error={errors.address}
                            icon={MapPin}
                            placeholder="Nhập địa chỉ"
                            required
                        />
                    </div>

                    <div className="my-6 border-t border-slate-100" />

                    <div className="mb-4 flex items-center gap-2">
                        <BriefcaseBusiness size={19} className="text-orange-500" />

                        <h3 className="font-bold text-slate-800">Thông tin công việc</h3>
                    </div>

                    <div className="grid min-w-0 grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
                        <FormField
                            {...commonProps}
                            label="Chức vụ"
                            name="position"
                            value={form.position}
                            error={errors.position}
                            icon={BriefcaseBusiness}
                            placeholder="Nhân viên điều phối"
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Bộ phận"
                            name="department"
                            value={form.department}
                            error={errors.department}
                            icon={Building2}
                            placeholder="Vận hành dịch vụ"
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Ngày vào làm"
                            name="hiredAt"
                            type="date"
                            value={form.hiredAt}
                            error={errors.hiredAt}
                            required
                        />

                        <FormField
                            {...commonProps}
                            label="Trạng thái nhân viên"
                            name="status_id"
                            value={form.status_id}
                            error={errors.status_id}
                            options={staffStatuses.map((item) => ({
                                value: item.id_status,
                                label: formatStaffStatus(item),
                            }))}
                            required
                        />

                        <div className="min-w-0">
                            <FormField
                                {...commonProps}
                                label="Quyền tài khoản"
                                name="idRole"
                                value={form.idRole}
                                error={errors.idRole}
                                icon={ShieldCheck}
                                options={roles.map((role) => ({ value: role.id_role, label: role.role_name }))}
                                required
                            />
                            {loadingRoles && <p className="mt-1 text-xs text-slate-500">Đang tải danh sách quyền...</p>}
                            {roleError && (
                                <div className="mt-1 text-xs text-red-600">
                                    {roleError}{' '}
                                    <button
                                        type="button"
                                        className="underline"
                                        onClick={() => setRoleRetry((n) => n + 1)}
                                    >
                                        Thử lại
                                    </button>
                                </div>
                            )}
                        </div>

                        <FormField
                            {...commonProps}
                            label="Trạng thái tài khoản"
                            name="statusAccount"
                            value={form.statusAccount}
                            error={errors.statusAccount}
                            options={statuses.map((status) => ({
                                value: status,
                                label: getStatusLabel(status),
                            }))}
                            required
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                    >
                        Hủy bỏ
                    </button>

                    <button
                        type="submit"
                        disabled={submitting || loadingRoles || !roles.length}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
                    >
                        {submitting ? (
                            <Loader2 size={17} className="animate-spin" />
                        ) : editing ? (
                            <Save size={17} />
                        ) : (
                            <UserPlus size={17} />
                        )}

                        {submitting ? 'Đang xử lý...' : editing ? 'Lưu thay đổi' : 'Tạo nhân viên'}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
