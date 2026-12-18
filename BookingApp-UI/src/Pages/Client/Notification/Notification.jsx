import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Bell, Loader2 } from 'lucide-react';
import apiClient from '../../../utils/apiClient';

const formatTime = (value) => {
    if (!value) return '';

    // Hỗ trợ LocalDateTime dạng mảng
    if (Array.isArray(value) && value.length >= 5) {
        const date = new Date(
            value[0],
            value[1] - 1,
            value[2],
            value[3],
            value[4],
            value[5] ?? 0,
        );

        return date.toLocaleString('vi-VN');
    }

    // Hỗ trợ định dạng dd-MM-yyyy HH:mm:ss
    if (typeof value === 'string') {
        const match = value.match(
            /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2}):(\d{2})$/,
        );

        if (match) {
            const [, day, month, year, hour, minute, second] = match;

            return `${day}/${month}/${year} ${hour}:${minute}:${second}`;
        }

        const date = new Date(value);

        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleString('vi-VN');
        }

        return value;
    }

    return '';
};

export default function NotificationDetail() {
    const navigate = useNavigate();
    const { state } = useLocation();

    const idUserNotify = state?.id_user_notify;
    const idNotify = state?.id_notify;

    const [notification, setNotification] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    /* FETCH NOTIFICATION DETAIL */
    useEffect(() => {
        const controller = new AbortController();

        const fetchDetail = async () => {
            setNotification(null);
            setErrorMessage('');

            if (idUserNotify == null || idNotify == null) {
                setErrorMessage('Không tìm thấy thông tin thông báo');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                const res = await apiClient.get(
                    '/user/notification/',
                    {
                        params: {
                            id_user_notifi: idUserNotify,
                            id_notify: idNotify,
                        },
                        signal: controller.signal,
                    },
                );

                if (controller.signal.aborted) return;

                const data = res.data?.data;

                if (!data) {
                    setErrorMessage('Không tìm thấy thông báo');
                    return;
                }

                setNotification({
                    title: data.title,
                    content: data.message,
                    createdAt: formatTime(data.created_at),
                    type: data.type,
                    idType: data.id_type,
                });

                // Cập nhật số lượng thông báo chưa đọc
                window.dispatchEvent(
                    new Event('notification-read'),
                );
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải chi tiết thông báo:',
                    error.response?.data || error,
                );

                setErrorMessage(
                    error.response?.data?.message ||
                        'Không thể tải chi tiết thông báo',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchDetail();

        return () => controller.abort();
    }, [idUserNotify, idNotify]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* HEADER */}
            <div className="bg-white border-b sticky top-0 z-10">
                <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-full hover:bg-gray-100"
                        aria-label="Quay lại"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <Bell className="text-orange-500" />

                    <span className="font-semibold text-lg">
                        Chi tiết thông báo
                    </span>
                </div>
            </div>

            {/* CONTENT */}
            <div className="max-w-3xl mx-auto px-4 py-6">
                {loading ? (
                    /* LOADING */
                    <div className="bg-white rounded-2xl shadow-sm py-16 flex flex-col items-center justify-center gap-3">
                        <Loader2
                            size={32}
                            className="animate-spin text-orange-500"
                        />

                        <p className="text-sm text-gray-500">
                            Đang tải thông báo...
                        </p>
                    </div>
                ) : errorMessage || !notification ? (
                    /* ERROR */
                    <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-orange-50 flex items-center justify-center">
                            <Bell
                                size={30}
                                className="text-orange-500"
                            />
                        </div>

                        <h3 className="font-semibold text-gray-800 mb-2">
                            Không thể hiển thị thông báo
                        </h3>

                        <p className="text-sm text-gray-500 mb-5">
                            {errorMessage ||
                                'Thông báo không tồn tại'}
                        </p>

                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="px-5 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
                        >
                            Quay lại
                        </button>
                    </div>
                ) : (
                    /* NOTIFICATION DETAIL */
                    <div className="bg-white rounded-2xl shadow p-6">
                        <h1 className="text-xl font-semibold mb-2 break-words">
                            {notification.title}
                        </h1>

                        <p className="text-sm text-gray-400 mb-5">
                            {notification.createdAt}
                        </p>

                        <div className="text-gray-700 leading-relaxed whitespace-pre-line break-words">
                            {notification.content}
                        </div>

                        {/* VIEW REPAIR REQUEST */}
                        {notification.type ===
                            'ACCEPTED_REQUEST' && (
                            <div className="mt-6 text-right">
                                <button
                                    type="button"
                                    onClick={() =>
                                        navigate('/request')
                                    }
                                    className="px-5 py-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
                                >
                                    Xem đơn sửa chữa
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}