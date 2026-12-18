import { formatDateTimeArray } from '../../../utils/formatDate';
export const hasReply = (item) => Boolean(String(item?.idStaff ?? '').trim());
export const formatDate = (value) => (Array.isArray(value) ? formatDateTimeArray(value) : value || '—');
