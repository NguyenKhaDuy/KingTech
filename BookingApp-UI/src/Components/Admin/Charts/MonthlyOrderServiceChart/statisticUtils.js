export const REQUIRED_STATUSES = ['COMPLETED', 'INCOMPLETE', 'CANCEL', 'CANCE', 'CANCELED', 'CANCELLED'];

export const normalizeStatus = (value) =>
    String(value ?? '')
        .trim()
        .toUpperCase()
        .replace(/[^A-Z]/g, '');

export const getResponseData = (response) => response?.data?.data ?? response?.data ?? [];
