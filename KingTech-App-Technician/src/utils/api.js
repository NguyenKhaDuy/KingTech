import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BASE_URL = "http://10.0.2.2:8082/api";

let refreshPromise = null;

// AXIOS INSTANCE
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "X-Client-Type": "mobile",
  },
});

// API KHÔNG CẦN REFRESH
const isAuthRequest = (url = "") => {
  const path = url
    .split("?")[0]
    .replace(/\/+$/, "")
    .replace(/^\/api(?=\/)/, "");

  return [
    "/login",
    "/register",
    "/logout",
    "/refresh-token",
    "/forgot-password",
  ].includes(path.startsWith("/") ? path : `/${path}`);
};

// LƯU THÔNG TIN ĐĂNG NHẬP
export const saveAuth = async (response) => {
  const data = response?.data?.token
    ? response.data
    : response;

  const token = data?.token;

  const refreshToken =
    data?.refreshToken ||
    data?.resfreshToken ||
    data?.refresh_token;

  if (!token) {
    throw new Error("Không tìm thấy Access Token");
  }

  if (!refreshToken) {
    throw new Error("Không tìm thấy Refresh Token");
  }

  const user = {
    ...(data.user || data),
    full_name:
      data.user?.full_name ||
      data.full_name ||
      data.name ||
      "",
  };

  // Không lưu trùng token bên trong thông tin user
  delete user.token;
  delete user.refreshToken;
  delete user.resfreshToken;
  delete user.refresh_token;

  await AsyncStorage.multiSet([
    ["token", token],
    ["refreshToken", refreshToken],
    ["user", JSON.stringify(user)],
  ]);
};

// LẤY ACCESS TOKEN
export const getToken = async () => {
  return AsyncStorage.getItem("token");
};

// LẤY REFRESH TOKEN
export const getRefreshToken = async () => {
  return AsyncStorage.getItem("refreshToken");
};

// LẤY USER
export const getUser = async () => {
  const user = await AsyncStorage.getItem("user");

  return user ? JSON.parse(user) : null;
};

// LẤY ID USER
export const getUserId = async () => {
  const user = await getUser();

  return user?.id_user ?? user?.idUser ?? user?.id ?? null;
};

// XÓA PHIÊN ĐĂNG NHẬP
export const clearAuth = async () => {
  await AsyncStorage.multiRemove([
    "token",
    "refreshToken",
    "user",
  ]);
};

// REFRESH TOKEN
export const refreshToken = async () => {
  // Nếu đang refresh thì chờ request hiện tại
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    try {
      const oldRefreshToken = await getRefreshToken();

      if (!oldRefreshToken) {
        await clearAuth();

        throw new Error("Không tìm thấy Refresh Token");
      }

      // Dùng axios trực tiếp để tránh interceptor lặp
      const response = await axios.post(
        `${BASE_URL}/refresh-token/`,
        {
          refreshToken: oldRefreshToken,
        },
        {
          timeout: 15000,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Client-Type": "mobile",
          },
        },
      );

      const newToken = response.data?.token;

      const newRefreshToken =
        response.data?.refreshToken ??
        response.data?.resfreshToken;

      if (!newToken || !newRefreshToken) {
        throw new Error(
          "Backend không trả về đầy đủ Token mới",
        );
      }

      const user = await getUser();

      const storageItems = [
        ["token", newToken],
        ["refreshToken", newRefreshToken],
      ];

      if (user) {
        storageItems.push([
          "user",
          JSON.stringify({
            ...user,
            token: newToken,
          }),
        ]);
      }

      // Cập nhật Access Token và Refresh Token mới
      await AsyncStorage.multiSet(storageItems);

      return newToken;
    } catch (error) {
      const status = error.response?.status;

      console.error("[REFRESH ERROR]", {
        status,
        data: error.response?.data,
        message: error.message,
      });

      // Chỉ xóa phiên khi Refresh Token không hợp lệ
      if (status === 401) {
        await clearAuth();
      }

      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  async (config) => {
    // Không gắn Access Token vào API xác thực
    if (isAuthRequest(config.url)) {
      return config;
    }

    let token;

    // Chờ nếu request khác đang refresh
    if (refreshPromise) {
      token = await refreshPromise;
    } else {
      token = await getToken();
    }

    if (token) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const status = error.response?.status;

    const originalRequest = error.config;

    if (
      axios.isCancel(error) ||
      error.code === "ERR_CANCELED"
    ) {
      return Promise.reject(error);
    }

    // ACCESS TOKEN HẾT HẠN
    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest(originalRequest.url)
    ) {
      const storedRefreshToken =
        await getRefreshToken();

      // Người dùng chưa đăng nhập
      if (!storedRefreshToken) {
        return Promise.reject(error);
      }

      // Chỉ gọi lại API một lần
      originalRequest._retry = true;

      try {
        const currentToken = await getToken();

        const oldToken = String(
          originalRequest.headers?.Authorization || "",
        ).replace(/^Bearer\s+/i, "");

        let newToken;

        // Request khác đã refresh thành công
        if (
          currentToken &&
          currentToken !== oldToken
        ) {
          newToken = currentToken;
        } else {
          newToken = await refreshToken();
        }

        originalRequest.headers.Authorization =
          `Bearer ${newToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    // CÁC LỖI KHÁC
    if (status === 401) {
      console.log("Phiên đăng nhập không hợp lệ");
    } else if (status === 403) {
      console.log("Không có quyền truy cập");
    } else if (status >= 500) {
      console.log("Lỗi máy chủ:", status);
    } else if (!error.response) {
      console.log("Không thể kết nối đến máy chủ");
    }

    return Promise.reject(error);
  },
);

// GET
export const apiGet = async (url, config = {}) => {
  const response = await api.get(url, config);

  return response.data;
};

// POST
export const apiPost = async (
  url,
  data = {},
  config = {},
) => {
  const response = await api.post(url, data, config);

  return response.data;
};

// PUT
export const apiPut = async (
  url,
  data = {},
  config = {},
) => {
  const response = await api.put(url, data, config);

  return response.data;
};

// PATCH
export const apiPatch = async (
  url,
  data = {},
  config = {},
) => {
  const response = await api.patch(url, data, config);

  return response.data;
};

// DELETE
export const apiDelete = async (
  url,
  config = {},
) => {
  const response = await api.delete(url, config);

  return response.data;
};

// UPLOAD ẢNH / FORM DATA
export const apiUpload = async (
  url,
  formData,
  method = "post",
) => {
  const response = await api.request({
    url,
    method: method.toLowerCase(),
    data: formData,
    adapter: "xhr",
    timeout: 60000,
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "application/json",
    },
  });

  return response.data;
};

// ĐĂNG XUẤT
export const logout = async () => {
  // Chờ refresh hoàn thành trước khi đăng xuất
  if (refreshPromise) {
    try {
      await refreshPromise;
    } catch {
      // Tiếp tục xử lý đăng xuất
    }
  }

  const storedRefreshToken = await getRefreshToken();

  await apiPost("/logout/", {
    refreshToken: storedRefreshToken,
  });

  await clearAuth();
};

export default api;