export const REQUIRED_STATUSES = ['COMPLETED', 'INCOMPLETE', 'CANCEL', 'CANCE', 'CANCELED', 'CANCELLED'];
export const normalizeStatus = (value) =>
    String(value ?? '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z]/g, '');
export const getResponseData = (response) => response?.data?.data ?? response?.data ?? [];
export const statusLabel = (value) =>
    ({
        COMPLETED: 'Hoàn thành',
        INCOMPLETE: 'Chưa hoàn thành',
        CANCEL: 'Đã hủy',
        CANCE: 'Đã hủy',
        CANCELED: 'Đã hủy',
        CANCELLED: 'Đã hủy',
    })[normalizeStatus(value)] ||
    value ||
    'Chưa xác định';
export const formatDate = (value) => (value ? value.split('-').reverse().join('/') : '—');
export const formatNumber = (value) => Number(value).toLocaleString('vi-VN');
