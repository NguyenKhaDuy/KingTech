export const normalizeStatus = (value) => {
  if (value === null || value === undefined) return -1;

  const numericValue = Number(value);
  if ([6, 7, 8, 14].includes(numericValue)) return numericValue;

  const status = String(value).trim().toUpperCase();

  const statusMap = {
    RECEIVED: 6,
    RECEIVING: 7,
    COMPLETED: 8,
    CANCEL: 14,
    CANCELLED: 14,
    CANCELED: 14,
  };

  return statusMap[status] ?? -1;
};

export const getStatusPriority = (status) => {
  switch (normalizeStatus(status)) {
    case 7:
      return 1;
    case 6:
      return 2;
    case -1:
      return 3;
    case 8:
      return 4;
    case 14:
      return 5;
    default:
      return 3;
  }
};

export const parseScheduleDateTime = (item) => {
  const dateValue =
    item?.scheduled_date ??
    item?.scheduledDate ??
    item?.scheduledate ??
    item?.schedule_date ??
    item?.scheduleDate ??
    item?.date ??
    "";

  const timeValue =
    item?.scheduled_time ??
    item?.scheduledTime ??
    item?.scheduletime ??
    item?.schedule_time ??
    item?.scheduleTime ??
    item?.time_start ??
    item?.timeStart ??
    item?.time ??
    "00:00:00";

  if (!dateValue) return Infinity;

  const dateString = String(dateValue).trim();
  const timeString = String(timeValue).trim();

  let year, month, day;

  if (/^\d{2}-\d{2}-\d{4}$/.test(dateString)) {
    [day, month, year] = dateString.split("-").map(Number);
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    [year, month, day] = dateString.split("-").map(Number);
  } else {
    const timestamp = new Date(dateString).getTime();
    return Number.isFinite(timestamp) ? timestamp : Infinity;
  }

  const [hours = 0, minutes = 0, seconds = 0] = timeString
    .split(":")
    .map(Number);

  const timestamp = new Date(
    year,
    month - 1,
    day,
    hours || 0,
    minutes || 0,
    seconds || 0,
  ).getTime();

  return Number.isFinite(timestamp) ? timestamp : Infinity;
};

export const sortJobs = (items) =>
  [...items].sort((a, b) => {
    const statusDiff =
      getStatusPriority(a.status) - getStatusPriority(b.status);

    if (statusDiff !== 0) return statusDiff;

    return parseScheduleDateTime(a.raw) - parseScheduleDateTime(b.raw);
  });

export const formatJobDate = (item) => {
  const value =
    item?.scheduled_date ??
    item?.scheduledDate ??
    item?.schedule_date ??
    item?.scheduleDate ??
    item?.date;

  if (!value) return "Chưa có ngày";

  const text = String(value);

  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const [y, m, d] = text.split("-");
    return `${d}-${m}-${y}`;
  }

  return text;
};

export const formatJobTime = (item) => {
  const start =
    item?.scheduled_time ??
    item?.scheduledTime ??
    item?.scheduletime ??
    item?.schedule_time ??
    item?.scheduleTime ??
    item?.time_start ??
    item?.timeStart ??
    item?.time;

  const end = item?.time_end ?? item?.timeEnd;

  if (start && end) {
    return `${String(start).slice(0, 5)} - ${String(end).slice(0, 5)}`;
  }

  return start ? String(start).slice(0, 5) : "Chưa có giờ";
};

export const getStatusLabel = (status) => {
  switch (normalizeStatus(status)) {
    case 7:
      return "Đang thực hiện";
    case 6:
      return "Đã nhận";
    case 8:
      return "Hoàn thành";
    case 14:
      return "Đã hủy";
    default:
      return String(status ?? "Chưa xác định");
  }
};
