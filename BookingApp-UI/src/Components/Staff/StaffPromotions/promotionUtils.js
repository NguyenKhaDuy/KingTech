export const emptyPromotion = {
    idPromotion: null,
    name: '',
    description: '',
    discountValue: '',
    maxDiscount: '',
    minOrderValue: '',
    totalQuantity: '',
    startDate: '',
    endDate: '',
    promotionStatus: 'DRAFT',
    idServices: [],
};
export const money = (v) => Number(v || 0).toLocaleString('vi-VN') + ' ₫';
export const normalize = (v) =>
    String(v ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/gi, 'd')
        .toLowerCase()
        .trim();
export const dateInput = (v) =>
    /^\d{2}\/\d{2}\/\d{4}$/.test(v || '') ? v.split('/').reverse().join('-') : String(v || '').slice(0, 10);
export const errorMessage = (e) => e?.response?.data?.message || e?.message || 'Có lỗi xảy ra.';
export const serviceId = (s) => s.id_service ?? s.idService ?? s.id;
export const serviceName = (s) => s.name_service ?? s.nameService ?? s.serviceName ?? s.name ?? serviceId(s);
export const statusLabels = {
    DRAFT: 'Sắp diễn ra',
    ACTIVE: 'Đang áp dụng',
    PAUSED: 'Tạm dừng',
    EXPIRED: 'Hết hạn',
    CANCELLED: 'Đã hủy',
};
