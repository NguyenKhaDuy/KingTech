// paymentUtils.js

import { getToken, getUser } from "../../utils/api";

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export const getAuthInfo = async () => {
  const [savedToken, user] = await Promise.all([getToken(), getUser()]);

  if (!savedToken || !user) {
    throw new Error("Không tìm thấy thông tin đăng nhập");
  }

  const token = String(savedToken).replace(/^Bearer\s+/i, "");

  const id_user = user?.id_user ?? user?.idUser ?? user?.id ?? null;

  if (id_user === null || id_user === undefined || id_user === "") {
    throw new Error("Không tìm thấy ID kỹ thuật viên trong user");
  }

  return {
    token,
    user,
    id_user,
  };
};

export const getMethodCode = (method) => {
  const value = String(
    method?.code ?? method?.name_method ?? method?.nameMethod ?? "",
  )
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");

  if (value.includes("VNPAY")) {
    return "VNPAY";
  }

  if (value.includes("KINGTECHPAY")) {
    return "KINGTECH_PAY";
  }

  return value;
};
