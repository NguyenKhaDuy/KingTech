export const debtAmount = (row) => Math.max(0, Number(row?.technician_debt) || 0);
export const money = (value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
export const initials = (name) =>
    String(name || 'KT')
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((s) => s[0])
        .join('')
        .toUpperCase();

export const DEBT_STATUS = {
    NO_DEBT: { label: 'Không có công nợ', color: 'bg-green-50 text-green-700 border-green-200' },
    NORMAL: { label: 'Trong hạn mức', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    WARNING: { label: 'Cảnh báo hạn mức', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    OVER_LIMIT: { label: 'Vượt hạn mức', color: 'bg-red-50 text-red-700 border-red-200' },
};

export function getDebtStatus(row) {
    const amount = debtAmount(row);
    if (amount > 1000000) return 'OVER_LIMIT';
    if (amount > 200000) return 'WARNING';
    if (amount > 0) return 'NORMAL';
    return 'NO_DEBT';
}
