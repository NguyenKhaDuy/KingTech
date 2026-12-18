import { useState } from 'react';
import { X, Star } from 'lucide-react';
import { useToast } from '../../../Context/ToastContext';
import apiClient from '../../../utils/apiClient';

export default function RatingModal({ open, data, onClose }) {
    const [rating, setRating] = useState(0);
    const [hoverStar, setHoverStar] = useState(null);
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const { showToast } = useToast();

    if (!open || !data) return null;

    /* SUBMIT RATING */
    const handleSubmitRating = async () => {
        if (loading) return;

        if (rating === 0) {
            showToast('Vui lòng chọn số sao đánh giá', 'error');
            return;
        }

        if (!data.customer?.id_user || !data.technicicanDTO?.id_user) {
            showToast('Không tìm thấy thông tin đánh giá', 'error');
            return;
        }

        try {
            setLoading(true);

            const payload = {
                stars: rating,
                comment: comment.trim(),
                customer_id: data.customer.id_user,
                technician_id: data.technicicanDTO.id_user,
            };

            const res = await apiClient.post(
                '/customer/rating/',
                payload,
            );

            showToast(
                res.data?.message || 'Đánh giá thành công',
                'success',
            );

            setRating(0);
            setHoverStar(null);
            setComment('');

            onClose();
        } catch (error) {
            console.error(
                'Lỗi gửi đánh giá:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Gửi đánh giá thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-md rounded-xl p-6">
                {/* HEADER */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold">
                        Đánh giá dịch vụ
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="disabled:opacity-50"
                    >
                        <X />
                    </button>
                </div>

                {/* RATING STARS */}
                <div className="flex justify-center gap-3 mb-4">
                    {[1, 2, 3, 4, 5].map((s) => {
                        const active = (hoverStar ?? rating) >= s;

                        return (
                            <button
                                key={s}
                                type="button"
                                disabled={loading}
                                aria-label={`Đánh giá ${s} sao`}
                                aria-pressed={rating === s}
                                onClick={() => setRating(s)}
                                onMouseEnter={() => setHoverStar(s)}
                                onMouseLeave={() => setHoverStar(null)}
                                className="disabled:cursor-not-allowed"
                            >
                                <Star
                                    size={36}
                                    fill="currentColor"
                                    className={`
                                        cursor-pointer transition-all duration-200
                                        ${
                                            active
                                                ? 'text-yellow-400 scale-110 drop-shadow-[0_4px_6px_rgba(250,204,21,0.6)]'
                                                : 'text-gray-300'
                                        }
                                    `}
                                />
                            </button>
                        );
                    })}
                </div>

                {/* COMMENT */}
                <textarea
                    rows={4}
                    className="
                        w-full border border-gray-300 p-3
                        rounded-lg resize-none outline-none
                        focus:border-orange-500
                        focus:ring-2 focus:ring-orange-100
                        disabled:bg-gray-100
                    "
                    value={comment}
                    disabled={loading}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Nhận xét..."
                />

                {/* SUBMIT BUTTON */}
                <div className="flex justify-end mt-4">
                    <button
                        type="button"
                        onClick={handleSubmitRating}
                        disabled={loading || rating === 0}
                        className="
                            bg-orange-500 hover:bg-orange-600
                            text-white px-4 py-2 rounded
                            font-medium transition
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                        "
                    >
                        {loading
                            ? 'Đang gửi đánh giá...'
                            : 'Gửi đánh giá'}
                    </button>
                </div>
            </div>
        </div>
    );
}