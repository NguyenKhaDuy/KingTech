// Các request dùng apiGet/apiPost từ src/utils/api.js.
// Không cần khai báo URL máy chủ tại file tiện ích này.
export const transactionsPath = (walletId) =>
  `/wallet/${encodeURIComponent(String(walletId ?? ""))}/transactions`;

export const C = {
  orange: "#FF6600",
  dark: "#172033",
  bg: "#F6F7FB",
  white: "#FFFFFF",
  gray: "#526174",
  line: "#E8ECF2",
  green: "#15803D",
  red: "#DC3545",
  amber: "#946200",
  blue: "#3978C6",
};

export const FILTERS = [
  { id: "ALL", label: "Tất cả" },
  { id: "IN", label: "Tiền vào" },
  { id: "OUT", label: "Tiền ra" },
];

export const formatMoney = (value) =>
  `${Number(value ?? 0).toLocaleString("vi-VN", {
    maximumFractionDigits: 2,
  })} ₫`;

export const typeMeta = (type) => {
  switch (String(type ?? "").toUpperCase()) {
    case "DEPOSIT":
      return {
        label: "Nạp tiền",
        icon: "arrow-down-circle-outline",
        incoming: true,
      };
    case "WITHDRAW":
      return {
        label: "Rút tiền",
        icon: "arrow-up-circle-outline",
        incoming: false,
      };
    default:
      return {
        label: String(type ?? "Giao dịch"),
        icon: "swap-horizontal-outline",
        incoming: null,
      };
  }
};

export const statusMeta = (status) => {
  switch (String(status ?? "").toUpperCase()) {
    case "SUCCESS":
      return { label: "Thành công", color: C.green, bg: "#E8F8EF" };
    case "PENDING":
      return { label: "Đang chờ", color: C.amber, bg: "#FFF4DC" };
    case "FAILED":
      return { label: "Thất bại", color: C.red, bg: "#FDECEF" };
    case "CANCELED":
    case "CANCELLED":
      return { label: "Đã hủy", color: C.gray, bg: "#EDF1F6" };
    default:
      return {
        label: String(status ?? "Không rõ"),
        color: C.gray,
        bg: "#EDF1F6",
      };
  }
};

export const timestamp = (value) => {
  if (value instanceof Date) {
    const time = value.getTime();
    return Number.isFinite(time) ? time : 0;
  }

  const text = String(value ?? "").trim();
  // Hỗ trợ dd/MM/yyyy HH:mm:ss và dd-MM-yyyy HH:mm:ss.
  const match = text.match(
    /^(\d{2})[/-](\d{2})[/-](\d{4})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?/,
  );
  if (match) {
    const [, d, m, y, h = "00", min = "00", s = "00"] = match;
    const date = new Date(+y, +m - 1, +d, +h, +min, +s);
    // Tránh tự động chuẩn hóa ngày không hợp lệ (ví dụ 32/01).
    if (
      date.getFullYear() === +y &&
      date.getMonth() === +m - 1 &&
      date.getDate() === +d &&
      date.getHours() === +h &&
      date.getMinutes() === +min &&
      date.getSeconds() === +s
    ) {
      return date.getTime();
    }
    return 0;
  }

  const parsed = Date.parse(text);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const dateLabel = (value) => {
  const raw = String(value ?? "").trim();
  if (!raw) return "Chưa có thời gian";
  if (/^\d{2}[/-]\d{2}[/-]\d{4}/.test(raw)) return raw;
  const time = timestamp(raw);
  return time ? new Date(time).toLocaleString("vi-VN") : raw;
};

export const errorText = (error) => {
  const status = error?.response?.status;
  if (status === 401) return "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403) return "Bạn không có quyền xem lịch sử ví này.";
  if (status === 404)
    return "Không tìm thấy API lịch sử giao dịch. Kiểm tra đường dẫn trong WalletController.";

  const data = error?.response?.data;
  return String(
    data?.message ??
      data?.error ??
      error?.message ??
      "Không tải được giao dịch.",
  );
};
