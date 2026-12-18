import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { fetch as expoFetch } from "expo/fetch";
import { File } from "expo-file-system";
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
  const data = response?.data?.token ? response.data : response;

  const token = data?.token;

  const refreshToken =
    data?.refreshToken || data?.resfreshToken || data?.refresh_token;

  if (!token) {
    throw new Error("Không tìm thấy Access Token");
  }

  if (!refreshToken) {
    throw new Error("Không tìm thấy Refresh Token");
  }

  const user = {
    ...(data.user || data),
    full_name: data.user?.full_name || data.full_name || data.name || "",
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
  await AsyncStorage.multiRemove(["token", "refreshToken", "user"]);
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
        response.data?.refreshToken ?? response.data?.resfreshToken;

      if (!newToken || !newRefreshToken) {
        throw new Error("Backend không trả về đầy đủ Token mới");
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

export const isTokenExpired = (token) => {
  if (!token) return true;

  try {
    const decoded = jwtDecode(token);

    if (!decoded.exp) {
      return true;
    }

    const currentTime = Math.floor(Date.now() / 1000);

    // Refresh trước khi token hết hạn 10 giây
    return decoded.exp <= currentTime + 10;
  } catch (error) {

    return true;
  }
};

export const getValidToken = async () => {
  // Nếu đang refresh thì chờ hoàn thành
  if (refreshPromise) {
    return await refreshPromise;
  }

  const token = await getToken();

  // Token vẫn còn hiệu lực
  if (token && !isTokenExpired(token)) {
    return token;
  }

  const storedRefreshToken = await getRefreshToken();

  if (!storedRefreshToken) {
    throw new Error("Phiên đăng nhập đã hết hạn");
  }

  // Refresh và trả về token mới
  return await refreshToken();
};

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  async (config) => {
    // Không refresh đối với API xác thực
    if (isAuthRequest(config.url)) {
      return config;
    }

    // Giữ nguyên hành vi đối với API công khai
    const storedToken = await getToken();
    const storedRefreshToken = await getRefreshToken();

    if (!storedToken && !storedRefreshToken) {
      return config;
    }

    // Lấy Access Token còn hiệu lực
    const token = await getValidToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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

    if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
      return Promise.reject(error);
    }

    // ACCESS TOKEN HẾT HẠN
    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest(originalRequest.url)
    ) {
      const storedRefreshToken = await getRefreshToken();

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
        if (currentToken && currentToken !== oldToken) {
          newToken = currentToken;
        } else {
          newToken = await refreshToken();
        }

        originalRequest.headers.Authorization = `Bearer ${newToken}`;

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
export const apiPost = async (url, data = {}, config = {}) => {
  const response = await api.post(url, data, config);

  return response.data;
};

// PUT
export const apiPut = async (url, data = {}, config = {}) => {
  const response = await api.put(url, data, config);

  return response.data;
};

// PATCH
export const apiPatch = async (url, data = {}, config = {}) => {
  const response = await api.patch(url, data, config);

  return response.data;
};

// DELETE
export const apiDelete = async (url, config = {}) => {
  const response = await api.delete(url, config);

  return response.data;
};

// UPLOAD ẢNH / FORM DATA

const normalizeFormData = (formData) => {
  const normalized = new FormData();

  const appendPart = (key, value) => {
    if (value == null) {
      return;
    }

    // File của Expo
    if (value instanceof File) {
      normalized.append(key, value);
      return;
    }

    // Object ảnh kiểu React Native: { uri, name, type }
    if (
      typeof value === "object" &&
      typeof value.uri === "string"
    ) {
      const file = new File(value.uri);

      if (!file.exists) {
        throw new Error(
          `Không tìm thấy file: ${value.name || key}`,
        );
      }

      normalized.append(
        key,
        file,
        value.name || file.name,
      );

      return;
    }

    // Blob
    if (
      typeof Blob !== "undefined" &&
      value instanceof Blob
    ) {
      normalized.append(key, value);
      return;
    }

    // Dữ liệu thông thường
    normalized.append(key, String(value));
  };

  // FormData của React Native
  if (Array.isArray(formData._parts)) {
    formData._parts.forEach(([key, value]) => {
      appendPart(key, value);
    });

    return normalized;
  }

  // FormData hỗ trợ entries()
  if (typeof formData.entries === "function") {
    for (const [key, value] of formData.entries()) {
      appendPart(key, value);
    }

    return normalized;
  }

  throw new Error("FormData không hợp lệ");
};

export const apiUpload = async (
  url,
  formData,
  method = "post",
) => {
  const requestUrl =
    `${BASE_URL}/${url.replace(/^\/+/, "")}`;

  const sendRequest = async (token) => {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 120000);

    try {
      // Tạo FormData tương thích với expoFetch
      const uploadData = normalizeFormData(formData);

      const decoded = jwtDecode(token);

      const response = await expoFetch(requestUrl, {
        method: method.toUpperCase(),

        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "X-Client-Type": "mobile",
        },

        body: uploadData,
        signal: controller.signal,
      });

      const responseText = await response.text();

      let data = null;

      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          data = responseText;
        }
      }

      return {
        ok: response.ok,
        status: response.status,
        data,
      };
    } catch (error) {
      if (error.name === "AbortError") {
        const timeoutError = new Error(
          "Quá thời gian chờ phản hồi từ máy chủ.",
        );

        timeoutError.code = "UPLOAD_TIMEOUT";

        throw timeoutError;
      }

      throw error;
    } finally {
      clearTimeout(timeout);
    }
  };

  try {
    // Lấy Access Token còn hiệu lực
    let token = await getValidToken();

    if (!token) {
      throw new Error("Vui lòng đăng nhập lại");
    }

    // Gửi request lần đầu
    let result = await sendRequest(token);

    // Xử lý Access Token không hợp lệ
    if (result.status === 401) {

      const currentToken = await getToken();

      if (
        currentToken &&
        currentToken !== token &&
        !isTokenExpired(currentToken)
      ) {
        token = currentToken;
      } else {
        token = await refreshToken();
      }

      // Chỉ thử lại một lần
      result = await sendRequest(token);
    }

    if (!result.ok) {
      const error = new Error(
        result.data?.message ||
          `Máy chủ trả về HTTP ${result.status}`,
      );

      error.response = {
        status: result.status,
        data: result.data,
      };

      throw error;
    }

    return result.data;
  } catch (error) {
    console.error("[UPLOAD ERROR]", {
      code: error.code,
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    throw error;
  }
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
