import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import apiClient from '../../../utils/apiClient';

export default function RequestDetailModal({ open, requestId, onClose }) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    /* FETCH REQUEST DETAIL */
    useEffect(() => {
        if (!open || !requestId) return;

        const controller = new AbortController();

        const fetchRequestDetail = async () => {
            try {
                setLoading(true);
                setData(null);
                setError('');

                const res = await apiClient.get(
                    `/request/id=${encodeURIComponent(requestId)}`,
                    {
                        signal: controller.signal,
                    },
                );

                setData(res.data?.data || null);
            } catch (err) {
                if (
                    err.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi load chi tiết:',
                    err.response?.data || err,
                );

                setError(
                    err.response?.data?.message ||
                        'Không thể tải chi tiết yêu cầu',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchRequestDetail();

        return () => controller.abort();
    }, [open, requestId]);

    if (!open) return null;

    const customer = data?.customer;
    const technician = data?.technicicanDTO;

    const images = Array.isArray(data?.image_request)
        ? data.image_request
        : [];

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white w-[95%] md:w-[650px] max-h-[90vh] overflow-y-auto rounded-xl shadow-xl p-5 relative">
                {/* CLOSE */}
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-3 p-1 bg-gray-100 hover:bg-gray-200 rounded-full"
                >
                    <X size={20} />
                </button>

                <h2 className="text-xl font-semibold mb-4 pr-8 break-words">
                    Chi tiết yêu cầu #{data?.id_request || requestId}
                </h2>

                {/* LOADING */}
                {loading && (
                    <div className="flex flex-col items-center justify-center py-10 gap-3">
                        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />

                        <p className="text-gray-500">
                            Đang tải dữ liệu...
                        </p>
                    </div>
                )}

                {/* ERROR */}
                {!loading && error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-4 text-sm">
                        {error}
                    </div>
                )}

                {/* EMPTY DATA */}
                {!loading && !error && !data && (
                    <div className="text-center text-gray-500 py-10">
                        Không tìm thấy thông tin yêu cầu
                    </div>
                )}

                {/* DATA */}
                {!loading && data && (
                    <div className="space-y-5">
                        {/* SERVICE */}
                        <div>
                            <p className="font-medium">
                                Dịch vụ:
                            </p>

                            <p className="text-gray-700">
                                {data.name_service}
                            </p>
                        </div>

                        {/* STATUS */}
                        <div>
                            <p className="font-medium">
                                Trạng thái:
                            </p>

                            <span className="inline-block px-3 py-1 text-sm rounded-full bg-blue-100 text-blue-700">
                                {data.status_code}
                            </span>
                        </div>

                        {/* DESCRIPTION */}
                        <div>
                            <p className="font-medium">
                                Mô tả:
                            </p>

                            <p className="text-gray-700 break-words">
                                {data.description || 'Không có mô tả'}
                            </p>
                        </div>

                        {/* CUSTOMER */}
                        {customer && (
                            <div>
                                <p className="font-medium">
                                    Khách hàng:
                                </p>

                                <div className="flex items-center gap-3 mt-2">
                                    {customer.avatarBase64 ? (
                                        <img
                                            src={`data:image/jpeg;base64,${customer.avatarBase64}`}
                                            alt="Ảnh khách hàng"
                                            className="w-14 h-14 rounded-full border object-cover shrink-0"
                                        />
                                    ) : (
                                        <div className="w-14 h-14 rounded-full bg-gray-200 shrink-0" />
                                    )}

                                    <div className="min-w-0">
                                        <p className="font-semibold">
                                            Họ tên: {customer.full_name}
                                        </p>

                                        <p className="text-sm text-gray-600">
                                            Số điện thoại: {customer.phone_number}
                                        </p>

                                        <p className="text-sm text-gray-500 break-words">
                                            Địa chỉ: {customer.address}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TECHNICIAN */}
                        {technician && (
                            <div>
                                <p className="font-medium">
                                    Kỹ thuật viên:
                                </p>

                                <div className="flex items-center gap-3 mt-2">
                                    {technician.avatarBase64 ? (
                                        <img
                                            src={`data:image/jpeg;base64,${technician.avatarBase64}`}
                                            alt="Ảnh kỹ thuật viên"
                                            className="w-14 h-14 rounded-full border object-cover shrink-0"
                                        />
                                    ) : (
                                        <div className="w-14 h-14 rounded-full bg-gray-200 shrink-0" />
                                    )}

                                    <div className="min-w-0">
                                        <p className="font-semibold">
                                            Họ tên: {technician.full_name}
                                        </p>

                                        <p className="text-sm text-gray-600">
                                            Số điện thoại: {technician.phone_number}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            Kinh nghiệm:{' '}
                                            {technician.experience_year ?? 0} năm
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* TIME */}
                        <div>
                            <p className="font-medium">
                                Thời gian:
                            </p>

                            <p className="text-gray-700">
                                {data.scheduled_date} - {data.scheduled_time}
                            </p>
                        </div>

                        {/* LOCATION */}
                        <div>
                            <p className="font-medium">
                                Địa điểm:
                            </p>

                            <p className="text-gray-700 break-words">
                                {data.location}
                            </p>
                        </div>

                        {/* IMAGES */}
                        {images.length > 0 && (
                            <div>
                                <p className="font-medium mb-2">
                                    Ảnh minh họa khách hàng gửi:
                                </p>

                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {images.map((img, index) => (
                                        <img
                                            key={index}
                                            src={`data:image/jpeg;base64,${img}`}
                                            alt={`Ảnh yêu cầu ${index + 1}`}
                                            loading="lazy"
                                            className="w-full h-32 object-cover rounded-lg border"
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* FOOTER */}
                <div className="mt-6 text-right">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
}