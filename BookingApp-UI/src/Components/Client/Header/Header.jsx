import React, { useEffect, useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Bell } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import apiClient from '../../../utils/apiClient';
import logo from '../../../assets/logo.png';
import { UserContext } from '../../../Context/UserContext';
import default_avatar from '../../../assets/default-avatar.jpg';
import getCookie from '../../../utils/getToken';
import { connectWebSocket, addWebSocketListener, disconnectWebSocket } from '../../../utils/stompClient';
import { jwtDecode } from 'jwt-decode';
import { useToast } from '../../../Context/ToastContext';

export default function HeaderBooking() {
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false); // mobile menu
    const [notifOpen, setNotifOpen] = useState(false);
    const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
    const [servicesDesktopOpen, setServicesDesktopOpen] = useState(false);
    const [servicesMobileOpen, setServicesMobileOpen] = useState(false);
    const [services, setServices] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [notification, setNotification] = useState(null);
    const { user, setUser } = useContext(UserContext);
    const isLoggedIn = !!user;
    const fetchNotifications = async () => {
        if (!user || !user.id_user) return;

        try {
            const res = await apiClient.get(`/user/notification/id_user=${encodeURIComponent(user.id_user)}`);

            if (res.data.data) {
                const notifs = res.data.data
                    .map((n) => ({
                        id: n.id_notify,
                        id_user_notify: n.id_user_notify,
                        title: n.title,
                        message: n.message,
                        type: n.type,
                        id_type: n.id_type,

                        unread: n.status_id === 2,

                        // hiển thị ngày giờ
                        time: n.dateTime,

                        // giữ để sort
                        createdAt: n.dateTime || n.created_at,
                    }))
                    .sort((a, b) => {
                        const parseDate = (value) => {
                            if (!value) return new Date(0);

                            // Backend trả dạng: dd-MM-yyyy HH:mm:ss
                            if (typeof value === 'string') {
                                const match = value.match(/^(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2}):(\d{2}))?$/);

                                if (match) {
                                    const [, day, month, year, hour = 0, minute = 0, second = 0] = match;

                                    return new Date(
                                        Number(year),
                                        Number(month) - 1,
                                        Number(day),
                                        Number(hour),
                                        Number(minute),
                                        Number(second),
                                    );
                                }

                                // Trường hợp backend trả ISO
                                const date = new Date(value);

                                if (!isNaN(date.getTime())) {
                                    return date;
                                }
                            }

                            return new Date(0);
                        };

                        return parseDate(b.createdAt) - parseDate(a.createdAt);
                    });

                setNotifications(notifs);
            }
        } catch (err) {
            console.error('Failed to fetch notifications:', err);
        }
    };
    useEffect(() => {
        fetchNotifications();
    }, [user]);

    // Fetch services
    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await apiClient.get('/service/all/');
                setServices(Array.isArray(res.data?.data) ? res.data.data : []);
            } catch (error) {
                console.error('Failed to fetch services:', error);
            }
        };
        fetchServices();
    }, []);

    useEffect(() => {
        const fetchUser = async () => {
            if (!getCookie('token') && !localStorage.getItem('user')) return;
            try {
                const res = await apiClient.get('/me/');
                if (res.data?.id_user) {
                    setUser(res.data);
                    localStorage.setItem('user', JSON.stringify(res.data));
                }
            } catch (err) {
                console.log('Chưa login');
            }
        };
        fetchUser();
    }, []);

    const markLocalAsRead = (id) => {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
    };

    const handleLogout = async () => {
        try {
            await apiClient.post('/logout/', {});
            disconnectWebSocket();
            localStorage.removeItem('user');
            document.cookie = 'token=; Max-Age=0; path=/';
            setUser(null);
            setNotifications([]);
            setAvatarMenuOpen(false);
            navigate('/');
        } catch (error) {
            showToast(error.response?.data?.message || 'Đăng xuất thất bại. Vui lòng thử lại.', 'error');
        }
    };

    useEffect(() => {
        if (!user?.id_user) return;
        const token = getCookie('token');

        if (!token) return;

        let decoded;
        try {
            decoded = jwtDecode(token);
        } catch (err) {
            return;
        }

        const roles = decoded.roles || [];

        if (!roles.includes('CUSTOMER')) return;

        // CONNECT
        connectWebSocket(token);

        // LISTEN
        const unsubscribe = addWebSocketListener((msg) => {
            console.log('RECEIVED:', msg);
            setNotification(msg);
        });

        return () => {
            unsubscribe();
            disconnectWebSocket();
        };
    }, [user?.id_user]);

    useEffect(() => {
        if (!notification) return;
        showToast(`Bạn có thông báo mới \n ${notification.title}`, 'success');
    }, [notification]);

    return (
        <header className="w-full bg-[#0a1a2f]/80 backdrop-blur-xl shadow-lg sticky top-0 z-50 border-b border-white/10">
            <div className="max-w-7xl mx-auto flex items-center justify-between py-4 px-6">
                {/* Logo */}
                <Link to="/">
                    <div className="flex items-center gap-3 cursor-pointer">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="w-12 h-12 rounded-2xl shadow-xl overflow-hidden flex items-center justify-center"
                        >
                            <img src={logo} alt="Logo" className="w-full h-full object-cover rounded-2xl" />
                        </motion.div>
                        <span className="text-3xl font-extrabold tracking-wide text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.6)]">
                            KingTech
                        </span>
                    </div>
                </Link>

                {/* Navigation Desktop */}
                <nav className="hidden md:flex items-center gap-10 text-gray-200 font-medium relative">
                    {/* Dịch vụ dropdown desktop */}
                    <div
                        className="relative cursor-pointer"
                        onMouseEnter={() => setServicesDesktopOpen(true)}
                        onMouseLeave={() => setServicesDesktopOpen(false)}
                    >
                        <span className="hover:text-orange-500 transition">Dịch vụ</span>
                        <AnimatePresence>
                            {servicesDesktopOpen && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute left-0 mt-2 bg-[#0f1f36] rounded-xl shadow-xl border border-white/10 overflow-hidden z-50 w-60"
                                >
                                    {services.map((service) => (
                                        <Link
                                            key={service.id_service}
                                            to={`/technicians?service=${service.id_service}&serviceName=${encodeURIComponent(service.nameService)}`}
                                            className="block px-4 py-3 text-white hover:text-orange-500 hover:bg-white/10 transition"
                                            onClick={() => setServicesDesktopOpen(false)}
                                        >
                                            {service.nameService}
                                        </Link>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Các nav khác */}
                    <Link to="/technicians" className="hover:text-orange-500 transition">
                        Kỹ thuật viên
                    </Link>
                    <Link to={isLoggedIn ? '/Booking' : '/login'} className="hover:text-orange-500 transition">
                        Đặt lịch
                    </Link>
                    <Link to="/contact" className="hover:text-orange-500 transition">
                        Liên hệ
                    </Link>
                </nav>

                {/* Right side */}
                <div className="flex items-center gap-4">
                    <div className="flex items-center space-x-2">
                        {/* Notification icon */}
                        {isLoggedIn && (
                            <div
                                className="relative"
                                onMouseEnter={() => {
                                    setNotifOpen(true);
                                    setOpen(false);
                                    setAvatarMenuOpen(false);
                                    fetchNotifications();
                                }}
                                onMouseLeave={() => setNotifOpen(false)}
                            >
                                <button className="relative flex items-center justify-center w-10 h-10">
                                    <Bell className="w-7 h-7 text-white hover:text-orange-500 transition" />
                                    {notifications.filter((n) => n.unread).length > 0 && (
                                        <span className="absolute top-0 right-0 bg-orange-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full">
                                            {notifications.filter((n) => n.unread).length}
                                        </span>
                                    )}
                                </button>

                                <AnimatePresence>
                                    {notifOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute right-0 mt-3 w-80 bg-[#0f1f36] rounded-xl overflow-hidden border border-white/10"
                                        >
                                            {/* Header */}
                                            <div className="p-4 text-orange-500 font-bold border-b border-white/10">
                                                Thông báo
                                            </div>

                                            {/* List */}
                                            <div className="max-h-80 overflow-y-auto">
                                                {notifications.length === 0 && (
                                                    <div className="px-4 py-6 text-center text-gray-400 text-sm">
                                                        Không có thông báo
                                                    </div>
                                                )}

                                                {notifications.map((n) => (
                                                    <Link
                                                        key={n.id_user_notify}
                                                        to={`/notification/detail`}
                                                        state={{ id_user_notify: n.id_user_notify, id_notify: n.id }}
                                                        onClick={() => {
                                                            markLocalAsRead(n.id); //cập nhật badge ngay
                                                            setNotifOpen(false);
                                                            fetchNotifications();
                                                        }}
                                                        className={`px-4 py-3 flex justify-between items-center border-b border-white/5 transition
        hover:bg-white/5
        ${n.unread ? 'bg-orange-500/10' : ''}
    `}
                                                    >
                                                        <div className="flex-1 pr-2">
                                                            <p className="text-white font-medium line-clamp-2">
                                                                {n.title}
                                                            </p>
                                                            <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                                                        </div>

                                                        {n.unread && (
                                                            <span className="w-2.5 h-2.5 bg-orange-500 rounded-full shrink-0" />
                                                        )}
                                                    </Link>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {/* Request icon */}
                        {isLoggedIn && (
                            <Link to="/request" className="relative flex items-center justify-center w-10 h-10">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-7 h-7 text-white hover:text-orange-500 transition"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                                    <path d="M9 3h6v4H9z" />
                                </svg>
                                {/* <span className="absolute top-0 right-0 bg-blue-500 text-white text-xs w-4 h-4 flex items-center justify-center rounded-full shadow">
                                    3
                                </span> */}
                            </Link>
                        )}

                        {/* Avatar */}
                        {isLoggedIn && user && (
                            <div
                                className="relative flex items-center justify-center w-10 h-10"
                                onMouseEnter={() => setAvatarMenuOpen(true)}
                                onMouseLeave={() => setAvatarMenuOpen(false)}
                            >
                                <button className="w-full h-full">
                                    <img
                                        src={
                                            user.avatarBase64
                                                ? `data:image/png;base64,${user.avatarBase64}`
                                                : default_avatar
                                        }
                                        alt="avatar"
                                        className="w-10 h-10 rounded-full border border-white/20 cursor-pointer"
                                    />
                                </button>

                                <AnimatePresence>
                                    {avatarMenuOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="absolute right-0 top-full mt-2 w-44 bg-[#0f1f36] text-white rounded-xl shadow-xl border border-white/10 overflow-hidden z-50"
                                        >
                                            {/* Hồ sơ */}
                                            <button
                                                onClick={() => navigate('/profile')}
                                                className="group w-full text-left px-4 py-3 flex items-center gap-2 transition hover:bg-white/5"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="w-5 h-5 text-white group-hover:text-orange-500 transition"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth={2}
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M5.121 17.804A13.937 13.937 0 0112 15c2.5 0 4.847.655 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />
                                                </svg>
                                                <span className="text-white group-hover:text-orange-500 transition">
                                                    Hồ sơ
                                                </span>
                                            </button>

                                            {/* Đăng xuất - nổi bật */}
                                            <button
                                                onClick={handleLogout}
                                                className="group w-full text-left px-4 py-3 flex items-center gap-2 transition 
                           bg-orange-500/10 hover:bg-orange-500/20"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="w-5 h-5 text-orange-400 group-hover:text-orange-500 transition"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth={2}
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1"
                                                    />
                                                </svg>
                                                <span className="text-orange-400 font-medium group-hover:text-orange-500 transition">
                                                    Đăng xuất
                                                </span>
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}
                    </div>

                    {/* Nếu chưa đăng nhập → Hiện login/register */}
                    {!isLoggedIn && (
                        <div className="hidden md:flex items-center gap-3">
                            <Link
                                to="/login"
                                className="bg-transparent border border-orange-500 text-orange-500 px-5 py-2.5 rounded-xl font-semibold hover:bg-orange-500 hover:text-white transition shadow"
                            >
                                Đăng nhập
                            </Link>
                            <Link
                                to="/register"
                                className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:opacity-90 transition shadow"
                            >
                                Đăng ký
                            </Link>
                        </div>
                    )}

                    {/* Mobile menu button */}
                    <button
                        className="md:hidden focus:outline-none text-white"
                        onClick={() => {
                            setOpen(!open);
                            setNotifOpen(false);
                            setAvatarMenuOpen(false);
                        }}
                    >
                        {open ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: -15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        className="md:hidden bg-[#0a1a2f]/95 backdrop-blur-xl shadow-xl border-t border-white/10"
                    >
                        <nav className="flex flex-col gap-4 py-6 px-6 text-gray-200 font-medium">
                            {/* Mobile dịch vụ */}
                            <div className="flex flex-col">
                                <button
                                    onClick={() => setServicesMobileOpen(!servicesMobileOpen)}
                                    className="text-left hover:text-orange-500 transition"
                                >
                                    Dịch vụ
                                </button>
                                <AnimatePresence>
                                    {servicesMobileOpen && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="ml-4 mt-2 flex flex-col gap-1"
                                        >
                                            {services.map((service) => (
                                                <Link
                                                    key={service.id_service}
                                                    to={`/services/${service.id_service}`}
                                                    className="block px-4 py-2 hover:bg-white/10 hover:text-orange-500 rounded transition"
                                                >
                                                    {service.name_service}
                                                </Link>
                                            ))}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>

                            <Link to="/technicians" className="hover:text-orange-500 transition">
                                Kỹ thuật viên
                            </Link>
                            <Link to={isLoggedIn ? '/Booking' : '/login'} className="hover:text-orange-500 transition">
                                Đặt lịch
                            </Link>
                            <Link to="/contact" className="hover:text-orange-500 transition">
                                Liên hệ
                            </Link>

                            {/* Mobile login/avatar */}
                            {!isLoggedIn ? (
                                <div className="flex flex-col gap-3 mt-3">
                                    <Link
                                        to="/login"
                                        className="block bg-transparent border border-orange-500 text-orange-500 px-6 py-2.5 rounded-xl font-semibold hover:bg-orange-500 hover:text-white transition shadow-md w-full text-center"
                                    >
                                        Đăng nhập
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="block bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:opacity-90 transition shadow-md w-full text-center"
                                    >
                                        Đăng ký
                                    </Link>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3 mt-3">
                                    {/* Avatar + Name */}
                                    <Link
                                        to="/profile"
                                        className="flex items-center gap-3 cursor-pointer px-4 py-2 hover:bg-white/10 rounded transition"
                                    >
                                        <img
                                            src={
                                                user.avatarBase64
                                                    ? `data:image/png;base64,${user.avatarBase64}`
                                                    : default_avatar
                                            }
                                            alt="avatar"
                                            className="w-10 h-10 rounded-full"
                                        />
                                        <span className="text-white font-medium">{user.full_name}</span>
                                    </Link>

                                    {/* Logout Button */}
                                    <button
                                        onClick={handleLogout}
                                        className="bg-red-500 text-white px-6 py-2 rounded-xl hover:bg-red-600 transition w-full text-center"
                                    >
                                        Đăng xuất
                                    </button>
                                </div>
                            )}
                        </nav>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
