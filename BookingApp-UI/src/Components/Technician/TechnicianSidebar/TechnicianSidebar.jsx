import { useEffect, useState, useContext, useCallback } from 'react';
import {
    Menu,
    Bell,
    ClipboardList,
    FileText,
    User,
    Wrench,
    MapPin,
    LogOut,
    Calendar,
    Mail,
    KeyRound,
    Briefcase,
} from 'lucide-react';

import logo from '../../../assets/logo.png';
import avatarDefault from '../../../assets/default-avatar.jpg';
import { UserContext } from '../../../Context/UserContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function TechnicianSidebar({ active, setActive }) {
    const [open, setOpen] = useState(true);
    const [notificationCount, setNotificationCount] = useState(0);
    const [loading, setLoading] = useState(false);

    const { user, setUser } = useContext(UserContext);
    const { showToast } = useToast();
    const navigate = useNavigate();

    /* GET TECHNICIAN ID */
    const getTechnicianId = () => {
        if (user?.id_user) {
            return user.id_user;
        }

        try {
            const localUser = localStorage.getItem('user');

            return localUser
                ? JSON.parse(localUser)?.id_user ?? null
                : null;
        } catch {
            return null;
        }
    };

    const technicianId = getTechnicianId();

    /* MENU */
    const menu = [
        {
            key: 'dashboard',
            label: 'Dashboard',
            icon: ClipboardList,
        },
        {
            key: 'orders',
            label: 'Đơn hàng',
            icon: FileText,
        },
        {
            key: 'notifications',
            label: 'Thông báo',
            icon: Bell,
            badge: notificationCount,
        },
        {
            key: 'schedules',
            label: 'Quản lí lịch làm việc',
            icon: Calendar,
        },
        {
            key: 'skills',
            label: 'Quản lý kỹ năng',
            icon: Wrench,
        },
        {
            key: 'services',
            label: 'Quản lý dịch vụ',
            icon: Briefcase,
        },
        {
            key: 'location',
            label: 'Quản lý vị trí',
            icon: MapPin,
        },
        {
            key: 'email',
            label: 'Quản lý Email',
            icon: Mail,
        },
        {
            key: 'password',
            label: 'Quản lý Mật khẩu',
            icon: KeyRound,
        },
        {
            key: 'account',
            label: 'Tài khoản',
            icon: User,
            avatar: true,
        },
        {
            key: 'logout',
            label: 'Đăng xuất',
            icon: LogOut,
        },
    ];

    /* FETCH TOTAL UNREAD */
    const fetchTotalUnread = useCallback(
        async (signal) => {
            if (!technicianId) {
                setNotificationCount(0);
                return;
            }

            try {
                let page = 1;
                let totalPages = 1;
                let totalUnread = 0;

                do {
                    if (signal?.aborted) return;

                    const res = await apiClient.get(
                        `/notification/id_user=${encodeURIComponent(technicianId)}`,
                        {
                            params: {
                                pageNo: page,
                            },
                            signal,
                        },
                    );

                    const notifications = Array.isArray(res.data?.data)
                        ? res.data.data
                        : [];

                    totalUnread += notifications.filter(
                        (notification) =>
                            Number(notification.status_id) === 2,
                    ).length;

                    const responseTotalPages = Number(
                        res.data?.total_page,
                    );

                    totalPages =
                        Number.isInteger(responseTotalPages) &&
                        responseTotalPages > 0
                            ? responseTotalPages
                            : 1;

                    page++;
                } while (page <= totalPages);

                if (!signal?.aborted) {
                    setNotificationCount(totalUnread);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    signal?.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải số lượng thông báo chưa đọc:',
                    error.response?.data || error,
                );
            }
        },
        [technicianId],
    );

    /* LOAD NOTIFICATIONS */
    useEffect(() => {
        let controller = new AbortController();

        const loadNotifications = () => {
            // Hủy yêu cầu cũ trước khi tải lại
            controller.abort();

            controller = new AbortController();

            fetchTotalUnread(controller.signal);
        };

        loadNotifications();

        window.addEventListener(
            'notification-read',
            loadNotifications,
        );

        return () => {
            controller.abort();

            window.removeEventListener(
                'notification-read',
                loadNotifications,
            );
        };
    }, [fetchTotalUnread]);

    /* AVATAR */
    const getAvatarSrc = () => {
        const avatar = user?.avatarBase64;

        if (!avatar || typeof avatar !== 'string') {
            return avatarDefault;
        }

        if (avatar.startsWith('data:image/')) {
            return avatar;
        }

        if (avatar.startsWith('iVBOR')) {
            return `data:image/png;base64,${avatar}`;
        }

        return `data:image/jpeg;base64,${avatar}`;
    };

    /* LOGOUT */
    const handleLogout = async () => {
        if (loading) return;

        try {
            setLoading(true);

            // Thu hồi Refresh Token và xóa Cookie từ backend
            await apiClient.post('/logout/', {});

            showToast('Đăng xuất thành công!', 'success');
        } catch (error) {
            console.error(
                'Lỗi đăng xuất:',
                error.response?.data || error,
            );

            showToast(
                'Không thể thu hồi phiên đăng nhập trên máy chủ',
                'warning',
            );
        } finally {
            // Xóa thông tin đăng nhập phía frontend
            localStorage.removeItem('user');

            document.cookie = 'token=; Max-Age=0; path=/;';

            setNotificationCount(0);
            setUser(null);
            setLoading(false);

            navigate('/login', {
                replace: true,
            });
        }
    };

    /* HANDLE MENU */
    const handleMenuClick = (key) => {
        if (loading) return;

        if (key === 'logout') {
            handleLogout();
            return;
        }

        setActive(key);
    };

    return (
        <div
            className={`
                ${open ? 'w-64' : 'w-20'}
                bg-white border-r shadow-sm
                h-screen flex flex-col
                transition-all duration-300
                overflow-hidden shrink-0
            `}
        >
            {/* HEADER */}
            <div className="flex items-center gap-3 border-b p-3 flex-none overflow-hidden">
                <img
                    src={logo}
                    alt="KingTech"
                    className="w-10 shrink-0"
                />

                <h1
                    className={`
                        text-xl font-semibold text-orange-500
                        transition-all duration-300 whitespace-nowrap
                        ${
                            !open
                                ? 'opacity-0 translate-x-5 pointer-events-none'
                                : 'opacity-100 translate-x-0'
                        }
                    `}
                >
                    TECHNICIAN
                </h1>
            </div>

            {/* MENU LIST */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 custom-scroll">
                {menu.map((m) => {
                    const Icon = m.icon;
                    const isActive = active === m.key;

                    return (
                        <button
                            key={m.key}
                            type="button"
                            disabled={loading}
                            title={!open ? m.label : undefined}
                            onClick={() => handleMenuClick(m.key)}
                            className={`
                                relative w-full flex items-center
                                p-3 mb-1 rounded-lg transition-colors
                                disabled:opacity-50
                                disabled:cursor-not-allowed
                                ${
                                    open
                                        ? 'justify-between'
                                        : 'justify-center'
                                }
                                ${
                                    isActive
                                        ? 'bg-orange-200 text-orange-700 font-medium'
                                        : 'text-gray-700 hover:bg-orange-100'
                                }
                            `}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {m.avatar ? (
                                    <img
                                        src={getAvatarSrc()}
                                        alt="Ảnh đại diện"
                                        onError={(e) => {
                                            if (
                                                e.currentTarget.getAttribute(
                                                    'src',
                                                ) !== avatarDefault
                                            ) {
                                                e.currentTarget.src =
                                                    avatarDefault;
                                            }
                                        }}
                                        className="
                                            w-6 h-6
                                            border-2 border-orange-500
                                            rounded-full object-cover
                                            shrink-0
                                        "
                                    />
                                ) : (
                                    <Icon
                                        size={20}
                                        className="shrink-0"
                                    />
                                )}

                                {open && (
                                    <span className="text-left">
                                        {m.label}
                                    </span>
                                )}
                            </div>

                            {/* NOTIFICATION BADGE */}
                            {m.badge > 0 && (
                                <span
                                    className={`
                                        bg-red-500 text-white
                                        text-xs rounded-full
                                        font-medium shrink-0
                                        ${
                                            open
                                                ? 'px-2 py-0.5'
                                                : 'absolute top-0 right-0 min-w-[18px] h-[18px] px-1 flex items-center justify-center'
                                        }
                                    `}
                                >
                                    {m.badge > 99
                                        ? '99+'
                                        : m.badge}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* TOGGLE SIDEBAR */}
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                title={open ? 'Thu gọn menu' : 'Mở rộng menu'}
                aria-label={open ? 'Thu gọn menu' : 'Mở rộng menu'}
                className="
                    flex-none mx-auto mb-3
                    bg-white border p-2
                    rounded-full shadow
                    hover:bg-orange-50
                    hover:text-orange-500
                    transition
                "
            >
                <Menu size={18} />
            </button>

            {/* LOADING */}
            <LoadingOverlay show={loading} />
        </div>
    );
}