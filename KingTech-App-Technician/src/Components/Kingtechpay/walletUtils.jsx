export const C = {
  orange: "#FF6600",
  dark: "#172033",
  bg: "#F6F7FB",
  white: "#FFF",
  gray: "#64748B",
  line: "#E8ECF2",
  green: "#159B64",
  red: "#DC3545",
};
export const money = (n) => `${Number(n || 0).toLocaleString("vi-VN")} ₫`;
export const getId = (w) => w?.walletId ?? w?.idWallet ?? w?.id;
export const getBankId = (b) => {
  const id =
    b?.id ??
    b?.idLinkedBank ??
    b?.linkedBankId ??
    b?.idLinkBankAccount ??
    b?.bankAccountId ??
    b?.linkId;
  return id == null || String(id).trim() === "" ? null : String(id);
};
export const extract = (data) => data?.data ?? data;

export const lookupFailure = (error) => {
  const status = error?.response?.status;
  const data = error?.response?.data;

  const message = data?.message || data?.detail || data?.reason || "";

  if (status === 400) {
    return message || "Thông tin ngân hàng không hợp lệ.";
  }

  if (status === 401) {
    return "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
  }

  if (status === 403) {
    return "Bạn không có quyền tra cứu tài khoản.";
  }

  if (status === 422) {
    return "Không tìm thấy tài khoản ngân hàng. Kiểm tra lại số tài khoản.";
  }

  if (status === 429) {
    return "Quá nhiều yêu cầu tra cứu. Vui lòng thử lại sau.";
  }

  if (status === 503) {
    return (
      message ||
      "Dịch vụ tra cứu ngân hàng đang không khả dụng. Vui lòng thử lại sau hoặc liên hệ bộ phận hỗ trợ."
    );
  }

  if (status === 502) {
    return message || "Dịch vụ ngân hàng trả về phản hồi không hợp lệ.";
  }

  return message || error?.message || "Không thể tra cứu tài khoản ngân hàng.";
};

export const errorMessage = (e) => {
  const status = e?.response?.status;
  const msg = e?.response?.data?.message || e?.response?.data?.error;
  if (status === 401) return "Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại.";
  if (status === 403) return "Bạn không có quyền thực hiện thao tác này.";
  return typeof msg === "string"
    ? msg
    : "Không thể thực hiện yêu cầu. Vui lòng thử lại.";
};
