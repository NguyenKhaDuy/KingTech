import avatarDefault from '../../../assets/default-avatar.jpg';
const money = (v) =>
    v == null || !Number.isFinite(Number(v)) ? 'Chưa có dữ liệu' : `${Number(v).toLocaleString('vi-VN')} ₫`;
const display = (v) => (v == null || v === '' ? 'Chưa cập nhật' : String(v));
const imageSrc = (v) =>
    !v || typeof v !== 'string' ? avatarDefault : /^(data:|https?:)/i.test(v) ? v : `data:image/jpeg;base64,${v}`;
const statusText = (v) =>
    ({
        ONLINE: 'Đang trực tuyến',
        OFFLINE: 'Ngoại tuyến',
        ACTIVE: 'Đang hoạt động',
        INACTIVE: 'Ngừng hoạt động',
        BUSY: 'Đang bận',
        AVAILABLE: 'Sẵn sàng',
    })[String(v || '').toUpperCase()] || display(v);
const statusStyle = (v) =>
    ['ONLINE', 'ACTIVE', 'AVAILABLE'].includes(String(v || '').toUpperCase())
        ? 'bg-emerald-50 text-emerald-700'
        : ['OFFLINE', 'INACTIVE'].includes(String(v || '').toUpperCase())
          ? 'bg-slate-100 text-slate-600'
          : 'bg-amber-50 text-amber-700';
const ACCOUNT = {
    ACTIVE: ['Đang hoạt động', 'bg-emerald-50 text-emerald-700'],
    INACTIVE: ['Không hoạt động', 'bg-slate-100 text-slate-600'],
    LOCKED: ['Bị khóa', 'bg-red-50 text-red-700'],
    SUSPENDED: ['Tạm dừng', 'bg-amber-50 text-amber-700'],
};
const accountOf = (t) => String(t?.statusAccount ?? t?.status_account ?? '').toUpperCase();
export { money, display, imageSrc, statusText, statusStyle, ACCOUNT, accountOf, avatarDefault };
