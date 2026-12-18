export const getServiceId = (service) =>
  service?.id_service ??
  service?.idService ??
  service?.service_id ??
  service?.serviceId ??
  service?.id;
export const getServiceName = (service) =>
  service?.service_name ??
  service?.nameService ??
  service?.name ??
  service?.title ??
  "Dịch vụ";
export const normalizeAddress = (value) =>
  String(value || "")
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export const formatAddress = (p = {}) =>
  [
    ...new Set(
      [
        p.name,
        p.housenumber,
        p.street,
        p.suburb,
        p.district,
        p.city,
        p.county,
        p.state,
        p.country,
      ]
        .filter(Boolean)
        .map((v) => String(v).trim())
        .filter(Boolean),
    ),
  ].join(", ");
export const formatDate = (date) =>
  `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`;
export const formatTime = (date) =>
  `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:00`;
export const startOfDay = (value) => {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d;
};
export const sameCalendarDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();
export const getCalendarDays = (monthDate) => {
  const y = monthDate.getFullYear(),
    m = monthDate.getMonth(),
    offset = (new Date(y, m, 1).getDay() + 6) % 7,
    count = new Date(y, m + 1, 0).getDate();
  const total = Math.ceil((offset + count) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const d = i - offset + 1;
    return d >= 1 && d <= count ? d : null;
  });
};
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const rad = (v) => (v * Math.PI) / 180,
    R = 6371,
    dLat = rad(lat2 - lat1),
    dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
