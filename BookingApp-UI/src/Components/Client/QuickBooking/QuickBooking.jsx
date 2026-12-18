import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import ServiceSelect from '../ServiceSelect/ServiceSelect';
import { useToast } from '../../../Context/ToastContext';
import apiClient from '../../../utils/apiClient';

export default function QuickBooking() {
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        id_service: '',
        scheduled_date: '',
        scheduled_time: '',
        location: '',
        description: '',
    });

    /* FETCH SERVICES */
    useEffect(() => {
        const controller = new AbortController();

        const fetchServices = async () => {
            try {
                const res = await apiClient.get('/service/all/', {
                    signal: controller.signal,
                });

                setServices(
                    Array.isArray(res.data?.data)
                        ? res.data.data
                        : [],
                );
            } catch (error) {
                if (error.code === 'ERR_CANCELED') return;

                console.error(
                    'Fetch services error:',
                    error.response?.data || error,
                );
            }
        };

        fetchServices();

        return () => controller.abort();
    }, []);

    /* GET CUSTOMER */
    const getCustomer = () => {
        try {
            const user = localStorage.getItem('user');

            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.error('User data không hợp lệ:', error);
            return null;
        }
    };

    /* HANDLE CHANGE */
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    /* HANDLE BOOKING */
    const handleSubmit = async () => {
        if (loading) return;

        const customer = getCustomer();

        if (!customer?.id_user) {
            showToast(
                'Vui lòng đăng nhập để đặt lịch!',
                'warning',
            );

            navigate('/login', {
                state: {
                    from: '/',
                },
            });

            return;
        }

        /* VALIDATE FORM */
        if (
            !form.id_service ||
            !form.scheduled_date ||
            !form.scheduled_time ||
            !form.location.trim()
        ) {
            showToast(
                'Vui lòng nhập đầy đủ thông tin',
                'error',
            );

            return;
        }

        /* CHECK SCHEDULE */
        const scheduledDateTime = new Date(
            `${form.scheduled_date}T${form.scheduled_time}`,
        );

        if (
            Number.isNaN(scheduledDateTime.getTime()) ||
            scheduledDateTime.getTime() <= Date.now()
        ) {
            showToast(
                'Thời gian đặt lịch phải lớn hơn thời gian hiện tại',
                'error',
            );

            return;
        }

        try {
            setLoading(true);

            /* 
                Kiểm tra phiên đăng nhập.
                apiClient tự động Refresh Token nếu hết hạn.
            */
            const res = await apiClient.get('/me/');

            const currentUser = res.data;

            if (!currentUser?.id_user) {
                showToast(
                    'Không tìm thấy thông tin khách hàng',
                    'error',
                );

                return;
            }

            const formData = {
                id_service: form.id_service,
                id_customer: currentUser.id_user,
                name_customer: currentUser.full_name,
                location: form.location.trim(),
                description: form.description.trim(),

                scheduled_date: form.scheduled_date
                    .split('-')
                    .reverse()
                    .join('-'),

                scheduled_time: `${form.scheduled_time}:00`,
            };

            navigate('/request', {
                state: {
                    formData,
                },
            });
        } catch (error) {
            showToast(
                error.response?.data?.message ||
                    'Không thể xác thực phiên đăng nhập',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section
            className="py-24 bg-gray-50"
            id="quick-booking"
        >
            <div className="max-w-4xl mx-auto px-6 text-center">
                <h2 className="text-4xl font-bold text-gray-900 mb-10">
                    Đặt Lịch Nhanh
                </h2>

                <div className="bg-white shadow-xl rounded-3xl p-10 border border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* DỊCH VỤ */}
                        <ServiceSelect
                            services={services}
                            selectedService={form.id_service}
                            setSelectedService={(value) =>
                                setForm((prev) => ({
                                    ...prev,
                                    id_service: value,
                                }))
                            }
                        />

                        {/* NGÀY HIỂN THỊ */}
                        <input
                            type="text"
                            readOnly
                            value={
                                form.scheduled_date
                                    ? new Date(
                                          form.scheduled_date +
                                              'T00:00:00',
                                      ).toLocaleDateString('vi-VN')
                                    : ''
                            }
                            placeholder="Chọn ngày sửa chữa"
                            onClick={(e) => {
                                const dateInput =
                                    e.currentTarget.nextElementSibling;

                                if (dateInput?.showPicker) {
                                    dateInput.showPicker();
                                } else {
                                    dateInput?.click();
                                }
                            }}
                            className="
                                w-full p-4 rounded-xl
                                border border-gray-300
                                focus:border-orange-500
                                focus:ring-2 focus:ring-orange-300
                                outline-none transition cursor-pointer
                            "
                        />

                        {/* INPUT DATE */}
                        <input
                            type="date"
                            name="scheduled_date"
                            value={form.scheduled_date || ''}
                            onChange={handleChange}
                            className="
                                absolute opacity-0
                                w-0 h-0 pointer-events-none
                            "
                        />

                        {/* GIỜ */}
                        <input
                            type="time"
                            name="scheduled_time"
                            value={form.scheduled_time}
                            onChange={handleChange}
                            className="
                                p-4 rounded-xl
                                border border-gray-300
                                outline-orange-500
                            "
                        />

                        {/* ĐỊA CHỈ */}
                        <input
                            type="text"
                            name="location"
                            placeholder="Địa chỉ"
                            value={form.location}
                            onChange={handleChange}
                            className="
                                p-4 rounded-xl
                                border border-gray-300
                                outline-orange-500
                                md:col-span-2
                            "
                        />

                        {/* MÔ TẢ */}
                        <textarea
                            name="description"
                            placeholder="Mô tả vấn đề"
                            value={form.description}
                            onChange={handleChange}
                            className="
                                p-4 rounded-xl
                                border border-gray-300
                                outline-orange-500
                                md:col-span-2 h-32
                            "
                        />
                    </div>

                    {/* BUTTON */}
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className={`
                            mt-8 w-full py-4 rounded-xl
                            text-lg font-semibold
                            transition shadow-md
                            ${
                                loading
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-orange-500 hover:bg-orange-600 text-white'
                            }
                        `}
                    >
                        {loading
                            ? 'Đang xử lý...'
                            : 'Đặt Lịch Ngay'}
                    </button>
                </div>
            </div>

            {/* LOADING */}
            {loading && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl shadow-xl flex flex-col items-center gap-4">
                        <div className="w-14 h-14 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />

                        <span className="text-gray-700 font-medium">
                            Đang xử lý, vui lòng chờ...
                        </span>
                    </div>
                </div>
            )}
        </section>
    );
}