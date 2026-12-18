import { apiGet } from "../../utils/api";
import { transactionsPath } from "./walletTransactionUtils";

export async function getWalletTransactions(walletId) {
  if (!walletId || !String(walletId).trim()) {
    throw new Error("Không xác định được ID ví.");
  }

  const path = transactionsPath(walletId);

  try {

    const response = await apiGet(path);

    // Tương thích nếu apiGet trả AxiosResponse
    // hoặc đã trả trực tiếp response.data.
    const payload =
      response &&
      typeof response === "object" &&
      "data" in response &&
      "status" in response
        ? response.data
        : response;

    if (!Array.isArray(payload)) {

      throw new Error("API lịch sử giao dịch không trả về danh sách JSON.");
    }

    return payload;
  } catch (error) {
    throw error;
  }
}
