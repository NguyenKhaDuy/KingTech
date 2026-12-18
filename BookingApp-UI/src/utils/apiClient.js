import axios from 'axios';
import getCookie from './getToken';
import { API_BASE_URL } from './api.js';

const BASE_URL = API_BASE_URL.replace(/\/+$/, '');

let refreshPromise = null;

// API KHÔNG CẦN REFRESH TOKEN
const isAuthRequest = (endpoint) => {
    const path = endpoint
        .split('?')[0]
        .replace(/\/+$/, '')
        .replace(/^\/api(?=\/)/, '');

    return [
        '/login',
        '/register',
        '/logout',
        '/refresh-token',
        '/forgot-password',
    ].includes(path);
};

// KIỂM TRA ACCESS TOKEN
export const isTokenExpired = (token) => {
    if (!token) return true;

    try {
        const payload = token.split('.')[1];

        if (!payload) return true;

        let base64 = payload
            .replace(/-/g, '+')
            .replace(/_/g, '/');

        base64 = base64.padEnd(
            Math.ceil(base64.length / 4) * 4,
            '='
        );

        const decoded = JSON.parse(atob(base64));

        if (!decoded.exp) return true;

        const currentTime = Math.floor(Date.now() / 1000);

        return decoded.exp <= currentTime + 10;
    } catch (error) {
        console.error('[AUTH] Invalid token:', error);
        return true;
    }
};

// XỬ LÝ PHIÊN ĐĂNG NHẬP HẾT HẠN
export const handleSessionExpired = () => {
    console.warn('[AUTH] Phiên đăng nhập hết hạn');

    localStorage.removeItem('user');

    document.cookie = 'token=; Max-Age=0; path=/;';

    window.dispatchEvent(
        new Event('auth:expired')
    );

    if (window.location.pathname !== '/login') {
        window.location.replace('/login');
    }
};

// REFRESH TOKEN
export const refreshToken = async () => {
    if (refreshPromise) {
        console.log('Chờ Refresh Token...');
        return refreshPromise;
    }

    console.log('Đang gọi Refresh API...');

    refreshPromise = axios
        .post(
            `${BASE_URL}/refresh-token/`,
            {},
            {
                withCredentials: true,
                timeout: 15000,
            }
        )
        .then((response) => {
            const newToken = response.data?.token;

            if (!newToken) {
                throw new Error(
                    'Backend không trả về Access Token mới'
                );
            }

            console.log('Refresh thành công');

            // Cập nhật thông tin user đang lưu
            const storedUser = localStorage.getItem('user');

            if (storedUser) {
                try {
                    const user = JSON.parse(storedUser);

                    const updatedUser = {
                        ...user,
                        token: newToken,
                    };

                    delete updatedUser.refreshToken;
                    delete updatedUser.resfreshToken;

                    localStorage.setItem(
                        'user',
                        JSON.stringify(updatedUser)
                    );
                } catch (error) {
                    console.error(
                        '[AUTH] Update user error:',
                        error
                    );
                }
            }

            // Đồng bộ Access Token với UserContext
            window.dispatchEvent(
                new CustomEvent('auth:refreshed', {
                    detail: {
                        token: newToken,
                    },
                })
            );

            return newToken;
        })
        .catch((error) => {
            const status = error.response?.status;

            console.error('[REFRESH ERROR]', {
                status,
                data: error.response?.data,
                message: error.message,
            });

            // Chỉ đăng xuất khi Refresh Token không hợp lệ
            if (status === 401) {
                handleSessionExpired();
            }

            throw error;
        })
        .finally(() => {
            refreshPromise = null;
        });

    return refreshPromise;
};

// KIỂM TRA REQUEST BỊ HỦY
const checkCanceled = (signal) => {
    if (signal?.aborted) {
        throw new axios.CanceledError(
            'Request đã bị hủy'
        );
    }
};

// API DÙNG CHUNG
export const request = async (
    method,
    endpoint,
    data = null,
    config = {}
) => {
    const path = endpoint.startsWith('/')
        ? endpoint
        : `/${endpoint}`;

    const skipRefresh = isAuthRequest(path);

    let token = getCookie('token');

    let refreshedBeforeRequest = false;

    const hasSession = Boolean(
        token || localStorage.getItem('user')
    );

    checkCanceled(config.signal);

    // CHỈ KIỂM TRA REFRESH MỘT LẦN
    if (!skipRefresh && hasSession) {
        if (refreshPromise) {
            token = await refreshPromise;

            refreshedBeforeRequest = true;
        } else if (isTokenExpired(token)) {
            console.log('Access Token hết hạn');

            token = await refreshToken();

            refreshedBeforeRequest = true;
        }
    }

    checkCanceled(config.signal);

    // HEADER
    const headers = {
        ...config.headers,
    };

    delete headers.Authorization;
    delete headers.authorization;

    if (token && !skipRefresh) {
        headers.Authorization = `Bearer ${token}`;
    }

    const requestConfig = {
        ...config,
        method,
        url: `${BASE_URL}${path}`,
        data,
        headers,
        withCredentials: true,
        timeout: config.timeout ?? 15000,
    };

    // GỌI API
    try {
        return await axios(requestConfig);
    } catch (error) {
        const status = error.response?.status;

        if (
            axios.isCancel(error) ||
            config.signal?.aborted
        ) {
            throw error;
        }

        console.error('[API ERROR]', {
            endpoint: path,
            status,
            data: error.response?.data,
        });

        if (
            skipRefresh ||
            !hasSession ||
            status !== 401 ||
            refreshedBeforeRequest
        ) {
            throw error;
        }

        // REFRESH KHI BACKEND TRẢ VỀ 401
        let newToken;

        const currentToken = getCookie('token');

        if (
            currentToken &&
            currentToken !== token &&
            !isTokenExpired(currentToken)
        ) {
            newToken = currentToken;
        } else {
            newToken = await refreshToken();
        }

        checkCanceled(config.signal);

        requestConfig.headers.Authorization =
            `Bearer ${newToken}`;

        console.log('Gọi lại API:', path);

        return axios(requestConfig);
    }
};

// HTTP METHODS
const apiClient = {
    get: (endpoint, config = {}) =>
        request('GET', endpoint, null, config),

    post: (endpoint, data = {}, config = {}) =>
        request('POST', endpoint, data, config),

    put: (endpoint, data = {}, config = {}) =>
        request('PUT', endpoint, data, config),

    patch: (endpoint, data = {}, config = {}) =>
        request('PATCH', endpoint, data, config),

    delete: (endpoint, config = {}) =>
        request(
            'DELETE',
            endpoint,
            config.data ?? null,
            config
        ),
};

export default apiClient;