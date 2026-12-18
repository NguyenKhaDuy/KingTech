import { useState, useEffect, useCallback } from 'react';
import apiClient from '../../../utils/apiClient';

export default function ProfileFeedback({ profile }) {
    const [content, setContent] = useState('');
    const [requestId, setRequestId] = useState(null);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingRequests, setLoadingRequests] = useState(false);
    const [success, setSuccess] = useState(null);
    const [errorMessage, setErrorMessage] = useState('');

    const customerId = profile?.id_user;

    /* FETCH REQUESTS */
    const fetchRequests = useCallback(async (signal) => {
        if (!customerId) return;

        try {
            setLoadingRequests(true);

            const res = await apiClient.get(
                `/customer/request/id_customer=${encodeURIComponent(customerId)}`,
                { signal },
            );

            if (res.data?.message === 'Success') {
                setRequests(
                    Array.isArray(res.data.data)
                        ? res.data.data
                        : [],
                );
            } else {
                setRequests([]);
                console.error(res.data?.message);
            }
        } catch (error) {
            if (error.code === 'ERR_CANCELED' || signal?.aborted) {
                return;
            }

            console.error(
                'Lỗi lấy danh sách request:',
                error.response?.data || error,
            );

            setRequests([]);
        } finally {
            if (!signal?.aborted) {
                setLoadingRequests(false);
            }
        }
    }, [customerId]);

    /* INIT */
    useEffect(() => {
        setRequests([]);
        setRequestId(null);
        setLoadingRequests(false);

        if (!customerId) return;

        const controller = new AbortController();

        fetchRequests(controller.signal);

        return () => controller.abort();
    }, [customerId, fetchRequests]);

    /* SUBMIT FEEDBACK */
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!content.trim() || loading) return;

        if (!customerId) {
            setSuccess(false);
            setErrorMessage('Không tìm thấy thông tin khách hàng');
            return;
        }

        try {
            setLoading(true);
            setSuccess(null);
            setErrorMessage('');

            const payload = {
                content: content.trim(),
                customer_id: customerId,
                request_id: requestId || null,
            };

            await apiClient.post(
                '/customer/feedback/',
                payload,
            );

            setContent('');
            setRequestId(null);
            setSuccess(true);
        } catch (error) {
            console.error(
                'Gửi feedback lỗi:',
                error.response?.data || error,
            );

            setErrorMessage(
                error.response?.data?.message ||
                    'Gửi phản hồi thất bại. Vui lòng thử lại.',
            );

            setSuccess(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800 mb-1">
                Góp ý & Phản hồi
            </h2>

            <p className="text-sm text-gray-500 mb-5">
                Ý kiến của bạn giúp chúng tôi cải thiện dịch vụ tốt hơn
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* SELECT REQUEST */}
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Mã yêu cầu (không bắt buộc)
                    </label>

                    <select
                        value={requestId ?? ''}
                        onChange={(e) => {
                            setRequestId(e.target.value || null);
                        }}
                        disabled={loadingRequests || loading}
                        className="
                            w-full rounded-xl
                            bg-gray-50 text-gray-800
                            border border-gray-300 p-3
                            outline-none
                            focus:border-orange-500
                            focus:ring-2 focus:ring-orange-500
                            disabled:bg-gray-100
                            disabled:text-gray-400
                        "
                    >
                        <option value="">
                            {loadingRequests
                                ? 'Đang tải danh sách yêu cầu...'
                                : '— Không chọn mã yêu cầu —'}
                        </option>

                        {requests.map((req) => (
                            <option
                                key={req.id_request}
                                value={req.id_request}
                            >
                                {req.code
                                    ? req.code
                                    : `Yêu cầu #${req.id_request} ${req.status_code || ''}`}
                            </option>
                        ))}
                    </select>
                </div>

                {/* CONTENT */}
                <textarea
                    rows={5}
                    value={content}
                    disabled={loading}
                    onChange={(e) => {
                        setContent(e.target.value);
                        setSuccess(null);
                        setErrorMessage('');
                    }}
                    placeholder="Nhập góp ý của bạn tại đây..."
                    className="
                        w-full rounded-xl bg-gray-50 text-gray-800
                        border border-gray-300 p-4
                        placeholder:text-gray-400
                        focus:outline-none
                        focus:ring-2 focus:ring-orange-500
                        disabled:opacity-60
                    "
                />

                {/* SUBMIT */}
                <button
                    type="submit"
                    disabled={
                        loading ||
                        !content.trim() ||
                        !customerId
                    }
                    className="
                        w-full py-3 rounded-xl
                        font-semibold text-white
                        bg-orange-500 hover:bg-orange-600
                        transition
                        disabled:opacity-60
                        disabled:cursor-not-allowed
                    "
                >
                    {loading
                        ? 'Đang gửi phản hồi...'
                        : 'Gửi phản hồi'}
                </button>

                {/* SUCCESS */}
                {success === true && (
                    <div className="text-green-700 text-sm bg-green-100 border border-green-200 rounded-lg p-3">
                        Gửi phản hồi thành công. Cảm ơn bạn!
                    </div>
                )}

                {/* ERROR */}
                {success === false && (
                    <div className="text-red-700 text-sm bg-red-100 border border-red-200 rounded-lg p-3">
                        {errorMessage}
                    </div>
                )}
            </form>
        </div>
    );
}