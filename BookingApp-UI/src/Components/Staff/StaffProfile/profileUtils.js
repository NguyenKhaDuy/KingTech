import avatarDefault from '../../../assets/default-avatar.jpg';
export const STATUS = {
    ACTIVE: 'Đang hoạt động',
    INACTIVE: 'Không hoạt động',
    LOCKED: 'Đã khóa',
    SUSPENDED: 'Tạm đình chỉ',
};
export const dateInput = (v) => {
    if (!v) return '';
    if (Array.isArray(v)) return `${v[0]}-${String(v[1]).padStart(2, '0')}-${String(v[2]).padStart(2, '0')}`;
    const s = String(v);
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    const m = s.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
};
export const dateDisplay = (v) => dateInput(v).split('-').reverse().join('/') || 'Chưa cập nhật';
export const toForm = (p) => ({
    full_name: p.full_name ?? '',
    email: p.email ?? '',
    phone_number: p.phone_number ?? '',
    address: p.address ?? '',
    dob: dateInput(p.dob),
    gender: { MALE: 'Nam', FEMALE: 'Nữ', Nam: 'Nam', Nữ: 'Nữ' }[p.gender] ?? '',
});
export const avatarSrc = (v) =>
    !v ? avatarDefault : /^(data:|https?:|blob:)/i.test(v) ? v : `data:image/jpeg;base64,${v}`;
export const errorText = (e) => e.response?.data?.message || e.response?.data?.detail || e.message || 'Có lỗi xảy ra';
export const fieldClass =
    'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:bg-slate-50 disabled:text-slate-600';
