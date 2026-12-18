export const URL = '/admin/promotions';
export const API = {
    create: '/admin/promotion',
    update: '/admin/promotion',
    status: '/admin/status/promotion',
    services: '/service/all/',
    remove: (id) => `/admin/promotion/id=${encodeURIComponent(id)}`,
};
export const money = (n) => (n == null || !Number.isFinite(Number(n)) ? '—' : Number(n).toLocaleString('vi-VN') + ' ₫');
export const statuses = {
    ACTIVE: 'Đang áp dụng',
    DRAFT: 'Sắp diễn ra',
    PAUSED: 'Tạm dừng',
    EXPIRED: 'Hết hạn',
    CANCELED: 'Đã hủy',
    CANCELLED: 'Đã hủy',
};
export const statusColors = {
    ACTIVE: 'bg-emerald-50 text-emerald-700',
    DRAFT: 'bg-blue-50 text-blue-700',
    PAUSED: 'bg-amber-50 text-amber-700',
    EXPIRED: 'bg-slate-100 text-slate-600',
    CANCELED: 'bg-red-50 text-red-700',
    CANCELLED: 'bg-red-50 text-red-700',
};
export const input =
    'w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:opacity-50';
export const button =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50';
export const primary =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50';
export const dateInput = (s) =>
    s?.includes('/')
        ? s.split('/').reverse().join('-')
        : s?.includes('-') && /^\d{2}-/.test(s)
          ? s.split('-').reverse().join('-')
          : s?.slice(0, 10) || '';
export const dateApi = (s) => s;
export const errorText = (e) => e.response?.data?.message || e.message || 'Có lỗi xảy ra';
export const fields = [
    ['discountValue', 'Mức giảm (%)', 1, 100],
    ['maxDiscount', 'Giảm tối đa (₫)', 0],
    ['minOrderValue', 'Đơn tối thiểu (₫)', 0],
    ['totalQuantity', 'Tổng số lượng', 1],
];
