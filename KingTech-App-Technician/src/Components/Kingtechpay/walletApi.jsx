import axios from "axios";
import api from "../../utils/api";

// Gọi API ví KingTech Pay
// Tự động gắn Access Token và xử lý Refresh Token
export async function walletRequest(method, path, data) {
  return api({
    method,
    url: path,
    data,
    timeout: 15000,
  });
}

// Lấy danh sách ngân hàng từ VietQR
// Sử dụng axios riêng, không gửi JWT của KingTech
export async function getVietQRBanks() {
  return axios.get("https://api.vietqr.io/v2/banks", {
    timeout: 15000,
    headers: {
      Accept: "application/json",
    },
  });
}
