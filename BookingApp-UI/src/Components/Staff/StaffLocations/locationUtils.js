export const emptyLocation = { id_location: null, conscious: '', district: '', ward: '' };
export const normalize = (value) =>
    String(value ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
export const errorMessage = (error) => error?.response?.data?.message || error?.message || 'Có lỗi xảy ra.';
export function readStaffId() {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        return user?.id_user || user?.idUser || user?.id_staff || user?.idStaff || '';
    } catch {
        return '';
    }
}
