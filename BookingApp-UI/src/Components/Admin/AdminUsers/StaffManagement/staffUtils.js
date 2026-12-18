export const EMPTY_FORM = {
    idStaff: '',
    idRole: '',
    full_name: '',
    email: '',
    phone_number: '',
    address: '',
    dob: '',
    gender: 'Nam',
    position: '',
    department: '',
    hiredAt: '',
    statusAccount: '',
    status_id: '',
};

export const uniqueRoles = (roles) =>
    Array.from(
        new Map(
            (Array.isArray(roles) ? roles : [])
                .filter((role) => role?.id_role && role?.role_name)
                .map((role) => [String(role.id_role), role]),
        ).values(),
    );

export const getStaffRoles = (staff) => uniqueRoles(staff?.roleDTOS);

export const STATUS_LABELS = {
    ACTIVE: 'Đang hoạt động',
    INACTIVE: 'Không hoạt động',
    LOCKED: 'Bị khóa',
    SUSPENDED: 'Tạm dừng',
};
export const ACCOUNT_STATUSES = Object.keys(STATUS_LABELS);
export const isActive = (status) => status === 'ACTIVE';
export const getStatusLabel = (status) => STATUS_LABELS[status] || status || 'Chưa xác định';
export const getStaffStatusId = (staff, statuses) => {
    const raw = staff?.status_id || staff?.id_status || staff?.status_staff;
    if (!raw) return '';
    const matches = statuses.filter((item) => String(item.id_status) === String(raw) || item.nameStatus === raw);
    return matches.length === 1 ? matches[0].id_status : '';
};
export const formatStaffStatus = (item) =>
    item.description?.trim() ? `${item.nameStatus} - ${item.description}` : item.nameStatus;

export const getStaffStatusName = (staff, statuses) => {
    const id = getStaffStatusId(staff, statuses);
    const item = statuses.find((item) => String(item.id_status) === String(id));
    return item ? formatStaffStatus(item) : staff?.status_staff || 'Chưa xác định';
};

export const toInputDate = (value) => {
    if (!value) return '';

    if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
        return value.substring(0, 10);
    }

    const parts = value.split(/[-/]/);

    if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }

    return '';
};

export const formatDate = (value) => {
    if (!value) return 'Chưa cập nhật';

    const date = toInputDate(value);

    if (!date) return value;

    const [year, month, day] = date.split('-');

    return `${day}/${month}/${year}`;
};

export const getErrorMessage = (error) => error.response?.data?.message || error.message || 'Đã xảy ra lỗi. Vui lòng thử lại.';

export const getInitials = (name) => {
    if (!name) return 'NV';

    return name
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((word) => word.charAt(0).toUpperCase())
        .join('');
};
