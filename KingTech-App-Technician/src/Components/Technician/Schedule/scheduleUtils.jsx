import { apiGet, apiPost, apiPut, apiDelete } from "../../../utils/api";

export const COLORS = {
  primary: "#F97316",
  primaryLight: "#FFF7ED",
  background: "#F8FAFC",
  screenBackground: "#F8FAFC",
  text: "#172033",
  subText: "#94A3B8",
  border: "#E9EEF5",
  green: "#16A36A",
  greenLight: "#E9F8F0",
  red: "#EF4444",
  redLight: "#FEF2F2",
  blue: "#4385F5",
  blueLight: "#EDF3FF",
};


export const API = {
  GET: (id) => `/technician/schedule/id-technician=${encodeURIComponent(id)}`,

  CREATE: "/technician/schedule/",

  UPDATE: "/technician/schedule/",

  DELETE: (id) => `/technician/schedule/id-schedule=${encodeURIComponent(id)}`,

  DETAIL: (id) => `/technician/schedule/id=${encodeURIComponent(id)}`,
};

// Lấy danh sách lịch của thợ
export const getSchedules = async (technicianId, pageNo = 1) => {
  return apiGet(API.GET(technicianId), {
    params: { pageNo },
  });
};

// Thêm lịch
export const createSchedule = async (payload) => {
  return apiPost(API.CREATE, payload);
};

// Cập nhật lịch
export const updateSchedule = async (payload) => {
  return apiPut(API.UPDATE, payload);
};

// Xóa lịch
export const deleteSchedule = async (scheduleId) => {
  return apiDelete(API.DELETE(scheduleId));
};

// Chi tiết lịch
export const getScheduleDetail = async (scheduleId) => {
  return apiGet(API.DETAIL(scheduleId));
};

export const formatDate = (date) => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${day}-${month}-${year}`;
};

export const parseDate = (value) => {
  if (!value) return new Date();

  if (value.includes("-")) {
    const parts = value.split("-").map(Number);

    if (parts[0] > 31) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    return new Date(parts[2], parts[1] - 1, parts[0]);
  }

  return new Date(value);
};

export const formatDisplayDate = (value) => {
  if (!value) return "";

  const date = parseDate(value);

  return `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}/${date.getFullYear()}`;
};

export const formatTime = (date) => {
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");

  return `${hour}:${minute}:00`;
};

export const parseTime = (value) => {
  if (!value) return new Date();

  const [hour, minute, second] = value.split(":").map(Number);
  const date = new Date();

  date.setHours(hour || 0, minute || 0, second || 0, 0);

  return date;
};

export const getTimeNumber = (time) => {
  const [hour, minute] = time.split(":").map(Number);

  return hour * 60 + minute;
};


export const getDayName = (date) => {
  const days = [
    "Chủ nhật",
    "Thứ hai",
    "Thứ ba",
    "Thứ tư",
    "Thứ năm",
    "Thứ sáu",
    "Thứ bảy",
  ];

  return days[date.getDay()];
};


export const getStatus = (status) => {
  const value = String(status || "").toUpperCase();

  if (["ACTIVE", "APPROVED", "AVAILABLE", "ONLINE"].includes(value)) {
    return {
      label: "Hoạt động",
      color: COLORS.green,
      background: COLORS.greenLight,
    };
  }

  if (["PENDING", "WAITING"].includes(value)) {
    return {
      label: "Chờ xác nhận",
      color: COLORS.blue,
      background: COLORS.blueLight,
    };
  }

  if (["CANCELLED", "CANCELED", "INACTIVE"].includes(value)) {
    return {
      label: "Đã hủy",
      color: COLORS.red,
      background: COLORS.redLight,
    };
  }

  return {
    label: status || "Chưa xác định",
    color: COLORS.subText,
    background: "#F0F1F3",
  };
};


export const getResponseData = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.result)) return result.result;
  if (Array.isArray(result?.content)) return result.content;

  return [];
};

export const formatDateForAPI = (date) => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  return `${year}-${month}-${day}`;
};
