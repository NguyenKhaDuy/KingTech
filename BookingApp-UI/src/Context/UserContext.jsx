import {
    createContext,
    useState,
    useEffect,
} from 'react';

import getCookie from '../utils/getToken';
import apiClient from '../utils/apiClient';

export const UserContext = createContext();

export function UserProvider({ children }) {
    const [user, setUser] = useState(null);

    const [initialized, setInitialized] = useState(false);

    const [sessionError, setSessionError] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        let active = true;

        // CẬP NHẬT USER KHI REFRESH THÀNH CÔNG
        const handleRefreshed = (event) => {
            const newToken = event.detail?.token;

            if (!newToken) return;

            setUser((prev) => {
                if (!prev) return prev;

                return {
                    ...prev,
                    token: newToken,
                };
            });
        };

        // PHIÊN ĐĂNG NHẬP HẾT HẠN
        const handleExpired = () => {
            setUser(null);
        };

        window.addEventListener(
            'auth:refreshed',
            handleRefreshed
        );

        window.addEventListener(
            'auth:expired',
            handleExpired
        );

        // KHÔI PHỤC PHIÊN ĐĂNG NHẬP
        const initializeUser = async () => {
            try {
                setInitialized(false);
                setSessionError(null);

                const storedUser =
                    localStorage.getItem('user');

                const token = getCookie('token');

                // Chưa từng đăng nhập hoặc đã đăng xuất
                if (!storedUser && !token) {
                    setUser(null);
                    return;
                }

                console.log('Kiểm tra phiên đăng nhập');

                // apiClient tự refresh nếu Access Token hết hạn
                const response = await apiClient.get(
                    '/me/',
                    {
                        signal: controller.signal,
                    }
                );

                if (!active) return;

                const currentUser = response.data;

                if (!currentUser?.id_user) {
                    throw new Error(
                        'Thông tin người dùng không hợp lệ'
                    );
                }

                // Không lưu Refresh Token trong localStorage
                const safeUser = {
                    ...currentUser,
                };

                delete safeUser.refreshToken;
                delete safeUser.resfreshToken;

                localStorage.setItem(
                    'user',
                    JSON.stringify(safeUser)
                );

                setUser(safeUser);

                console.log('Khôi phục phiên thành công');
            } catch (error) {
                if (
                    !active ||
                    controller.signal.aborted ||
                    error.code === 'ERR_CANCELED'
                ) {
                    return;
                }

                const status = error.response?.status;

                console.error(
                    '[USER CONTEXT ERROR]',
                    status,
                    error.response?.data
                );

                if (status === 401) {
                    localStorage.removeItem('user');

                    setUser(null);
                } else {
                    // Lỗi mạng hoặc lỗi server:
                    // không xóa phiên đăng nhập đã lưu
                    setSessionError(
                        error.response?.data?.message ||
                        'Không thể xác minh phiên đăng nhập'
                    );
                }
            } finally {
                if (active) {
                    setInitialized(true);
                }
            }
        };

        initializeUser();

        return () => {
            active = false;

            controller.abort();

            window.removeEventListener(
                'auth:refreshed',
                handleRefreshed
            );

            window.removeEventListener(
                'auth:expired',
                handleExpired
            );
        };
    }, []);

    return (
        <UserContext.Provider
            value={{
                user,
                setUser,
                initialized,
                sessionError,
            }}
        >
            {children}
        </UserContext.Provider>
    );
}