import apiClient from '../../../utils/apiClient';
import { API_BASE_URL } from '../../../utils/api';
export { API_BASE_URL };
export const base = '/admin',
    request = apiClient;
export const statuses = {
    AVAILABLE: ['Có thể sử dụng', 'green'],
    RESERVED: ['Đang giữ chỗ', 'blue'],
    USED: ['Đã sử dụng', 'purple'],
    EXPIRED: ['Hết hạn', 'slate'],
    REVOKED: ['Đã thu hồi', 'red'],
    APPLIED: ['Đã áp dụng', 'emerald'],
    CANCELED: ['Đã hủy', 'rose'],
    CANCELLED: ['Đã hủy', 'rose'],
};
export const colors = {
    green: 'bg-green-50 text-green-700',
    blue: 'bg-blue-50 text-blue-700',
    purple: 'bg-purple-50 text-purple-700',
    slate: 'bg-slate-100 text-slate-600',
    red: 'bg-red-50 text-red-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    rose: 'bg-rose-50 text-rose-700',
};
export const input =
    'w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100';
export const btn =
    'inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed';
export const primary =
    'inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed';
export const money = (n) => (n == null || !Number.isFinite(Number(n)) ? '—' : Number(n).toLocaleString('vi-VN') + ' ₫');
export const err = (e) => e.response?.data?.message || e.message || 'Có lỗi xảy ra';
export const list = (r) => {
    const d = r.data?.data ?? r.data;
    if (!Array.isArray(d)) throw new Error('Dữ liệu danh sách không hợp lệ');
    return d;
};
export const servicesOf = (v) => {
    const a = v?.serviceVoucher ?? v?.ServiceVoucher;
    return Array.isArray(a) ? a : [];
};
export async function allPromotions(signal) {
    const first = await request.get('/admin/promotions', { params: { pageNo: 1 }, signal });
    const result = [...list(first)];
    for (let page = 2; page <= Number(first.data?.total_page || 1); page++) {
        result.push(...list(await request.get('/admin/promotions', { params: { pageNo: page }, signal })));
    }
    return [...new Map(result.map((p) => [String(p.idPromotion), p])).values()];
}

// Thông tin nhân viên do backend trả về; không thay bằng người đang đăng nhập.
export const staffNameOf = (v) => v?.staffName ?? v?.staff?.fullName ?? v?.staff?.full_name ?? "";
export const staffIdOf = (v) => v?.idStaff ?? v?.staffId ?? v?.staff?.id_user ?? "";
