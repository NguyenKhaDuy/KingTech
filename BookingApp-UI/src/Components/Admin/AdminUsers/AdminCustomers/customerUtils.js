import apiClient from '../../../../utils/apiClient';

export const STATUS = {
    ACTIVE: { label: 'Đang hoạt động', style: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    INACTIVE: { label: 'Không hoạt động', style: 'bg-slate-100 text-slate-600 border-slate-200' },
    LOCKED: { label: 'Bị khóa', style: 'bg-red-50 text-red-700 border-red-100' },
    SUSPENDED: { label: 'Tạm dừng', style: 'bg-amber-50 text-amber-700 border-amber-100' },
};
export const getStatus = (customer) => customer?.statusAccount ?? customer?.status_account ?? null;

export async function request(path, signal) {
    try {
        const res = await apiClient.get(path, { signal });

        return res.data;
    } catch (error) {
        if (error.code === 'ERR_CANCELED') {
            throw error;
        }

        throw new Error(
            error.response?.data?.message ||
            error.message ||
            'Không thể kết nối máy chủ'
        );
    }
}