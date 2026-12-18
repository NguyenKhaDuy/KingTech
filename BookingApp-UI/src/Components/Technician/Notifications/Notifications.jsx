import apiClient from '../../../utils/apiClient';
import { useEffect, useState } from 'react';
import { Bell, ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function Notifications({ onAcceptOrder }) {
    const [notifications, setNotifications] = useState([]);
    const [acceptedOrders, setAcceptedOrders] = useState([]);

    const [openDetail, setOpenDetail] = useState(false);
    const [detail, setDetail] = useState(null);

    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);

    const parseDateTime = (dateTime) => {
        if (!dateTime) {
            return 0;
        }

        if (typeof dateTime === 'string') {
            const parts = dateTime.trim().split(' ');

            if (parts.length !== 2) {
                return 0;
            }

            const datePart = parts[0];
            const timePart = parts[1];

            const dateParts = datePart.split('-');
            const timeParts = timePart.split(':');

            if (dateParts.length !== 3 || timeParts.length !== 3) {
                return 0;
            }

            const day = Number(dateParts[0]);
            const month = Number(dateParts[1]);
            const year = Number(dateParts[2]);

            const hour = Number(timeParts[0]);
            const minute = Number(timeParts[1]);
            const second = Number(timeParts[2]);

            const date = new Date(year, month - 1, day, hour, minute, second);

            return date.getTime();
        }

        return 0;
    };

    useEffect(() => {
        const controller = new AbortController();
        fetchNotifications(page, controller.signal);
        return () => controller.abort();
    }, [page]);

    const fetchNotifications = async (pageNo = 1, signal) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));

            if (!user?.id_user) {
                return;
            }

            const res = await apiClient.get(`/user/notification/id_user=${encodeURIComponent(user.id_user)}`, {
                signal,
                params: {
                    page: pageNo,
                },
            });

            if (signal?.aborted) return;

            const data = Array.isArray(res.data?.data) ? res.data.data : [];

            const sortedData = [...data].sort((a, b) => {
                return parseDateTime(b.dateTime) - parseDateTime(a.dateTime);
            });

            setNotifications(sortedData);

            setPage(res.data?.current_page || pageNo);
            setTotalPage(res.data?.total_page || 1);
        } catch (err) {
            if (signal?.aborted || err.code === 'ERR_CANCELED') return;
            console.error('Fetch notifications error:', err.response?.data || err);
        }
    };

    const handleClickNotification = async (msg) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));

            if (!user?.id_user) {
                return;
            }

            const res = await apiClient.get('/user/notification/', {
                params: {
                    id_user_notifi: msg.id_user_notify,
                    id_notify: msg.id_notify,
                },
            });

            setDetail(res.data?.data);
            setOpenDetail(true);

            setNotifications((prev) =>
                prev.map((n) =>
                    n.id_user_notify === msg.id_user_notify
                        ? {
                              ...n,
                              status_id: 1,
                          }
                        : n,
                ),
            );

            window.dispatchEvent(new Event('notification-read'));
        } catch (err) {
            console.error('Read notification error:', err.response?.data || err);
        }
    };

    const handleAccept = (orderId) => {
        setAcceptedOrders((prev) => {
            // Không thêm trùng order
            if (prev.includes(orderId)) {
                return prev;
            }

            return [...prev, orderId];
        });

        onAcceptOrder?.(orderId);
    };

    return (
        <div>
            <h1 className="mb-4 text-2xl font-semibold">Thông báo</h1>

            <div className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow">
                {notifications.length === 0 && <p className="text-center text-gray-500">Không có thông báo</p>}
                {notifications.map((msg) => {
                    const isUnread = msg.status_id === 2;
                    const isAccepted = acceptedOrders.includes(msg.order_id);
                    return (
                        <div
                            key={msg.id_user_notify}
                            onClick={() => handleClickNotification(msg)}
                            className={`relative flex cursor-pointer items-start justify-between gap-4 rounded-xl border-b p-3 transition ${isUnread ? 'border-l-4 border-orange-500 bg-orange-50' : 'bg-white hover:bg-gray-50'} `}
                        >
                            {isUnread && (
                                <span className="absolute left-2 top-5 h-2.5 w-2.5 rounded-full bg-orange-500" />
                            )}

                            <div className="flex flex-col gap-1 pl-4">
                                <span
                                    className={`text-sm ${isUnread ? 'font-semibold text-gray-900' : 'text-gray-700'} `}
                                >
                                    {msg.title}
                                </span>
                                <span className="block max-w-[300px] truncate text-sm text-gray-600">
                                    {msg.message}
                                </span>
                                <span className="text-[11px] text-gray-400">{msg.dateTime}</span>
                            </div>
                            {msg.type === 'NEW_ORDER' &&
                                (!isAccepted ? (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();

                                            handleAccept(msg.order_id);
                                        }}
                                        className="h-9 rounded-lg bg-orange-500 px-4 text-sm text-white hover:bg-orange-600"
                                    >
                                        Nhận đơn
                                    </button>
                                ) : (
                                    <span className="font-semibold text-green-600">Đã nhận đơn</span>
                                ))}
                        </div>
                    );
                })}
            </div>
            {totalPage > 1 && (
                <div className="mt-6 flex justify-center gap-2">
                    {/* PREVIOUS */}
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="flex items-center gap-1 rounded border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <ChevronLeft size={18} />
                        Trước
                    </button>
                    {[...Array(totalPage)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setPage(i + 1)}
                            className={`rounded px-3 py-2 ${page === i + 1 ? 'bg-orange-500 text-white' : 'border'} `}
                        >
                            {i + 1}
                        </button>
                    ))}
                    <button
                        disabled={page === totalPage}
                        onClick={() => setPage(page + 1)}
                        className="flex items-center gap-1 rounded border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Sau
                        <ChevronRight size={18} />
                    </button>
                </div>
            )}

            {openDetail && detail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm backdrop-blur-sm"
                        onClick={() => setOpenDetail(false)}
                    />
                    <div className="relative w-[460px] max-w-[90%] animate-[fadeIn_.2s_ease-out] rounded-2xl bg-white p-6 shadow-2xl">
                        <button
                            onClick={() => setOpenDetail(false)}
                            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-black"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        <div className="mb-4 flex items-start gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                                <Bell size={20} strokeWidth={2} />
                            </div>
                            <div>
                                <h2 className="text-lg font-semibold leading-snug text-gray-900">{detail.title}</h2>

                                <p className="mt-0.5 text-xs text-gray-400">{detail.dateTime}</p>
                            </div>
                        </div>

                        <div className="mb-4 h-px bg-gray-200" />
                        <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">{detail.message}</p>

                        {/* FOOTER */}
                        <div className="mt-6 flex justify-end">
                            <button
                                onClick={() => setOpenDetail(false)}
                                className="rounded-lg bg-orange-500 px-4 py-2 text-sm text-white transition hover:bg-orange-600"
                            >
                                Đã hiểu
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
