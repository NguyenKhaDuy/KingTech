import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import apiClient from '../../../utils/apiClient';
import avatarDefault from '../../../assets/default-avatar.jpg';

export default function Testimonials() {
    const [reviews, setReviews] = useState([]);

    /* FETCH RATINGS */
    useEffect(() => {
        const controller = new AbortController();

        const fetchRatings = async () => {
            try {
                const res = await apiClient.get(
                    '/ratings/outstanding/',
                    {
                        signal: controller.signal,
                    },
                );

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                /* RANDOM REVIEWS */
                const shuffled = [...data];

                for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));

                    [shuffled[i], shuffled[j]] = [
                        shuffled[j],
                        shuffled[i],
                    ];
                }

                if (!controller.signal.aborted) {
                    setReviews(shuffled.slice(0, 3));
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Fetch ratings error:',
                    error.response?.data || error,
                );
            }
        };

        fetchRatings();

        return () => controller.abort();
    }, []);

    /* GET AVATAR */
    const getAvatarSrc = (avatar) => {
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

    return (
        <section
            className="py-24 bg-gray-50"
            id="testimonials"
        >
            <div className="max-w-7xl mx-auto px-6 text-center">
                {/* HEADER */}
                <h2 className="text-4xl font-bold text-gray-900 mb-16">
                    Đánh Giá Nổi Bật Từ Khách Hàng
                </h2>

                {/* REVIEWS LIST */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {reviews.map((item, index) => (
                        <motion.div
                            key={item.id_rating ?? index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{
                                duration: 0.5,
                                delay: index * 0.1,
                            }}
                            className="
                                bg-white shadow-lg rounded-3xl
                                p-8 border border-gray-100
                                hover:shadow-2xl transition
                            "
                        >
                            {/* AVATAR */}
                            <img
                                src={getAvatarSrc(item.avatarBase64)}
                                alt={item.full_name || 'Khách hàng'}
                                loading="lazy"
                                className="
                                    w-20 h-20 rounded-full
                                    mx-auto mb-4 object-cover border
                                "
                                onError={(e) => {
                                    e.currentTarget.onerror = null;
                                    e.currentTarget.src = avatarDefault;
                                }}
                            />

                            {/* STARS */}
                            <div className="flex justify-center mb-4">
                                {Array.from({
                                    length: Math.min(
                                        5,
                                        Math.max(
                                            0,
                                            Number(item.stars) || 0,
                                        ),
                                    ),
                                }).map((_, i) => (
                                    <Star
                                        key={i}
                                        className="
                                            w-5 h-5
                                            text-orange-500
                                            fill-orange-500
                                        "
                                    />
                                ))}
                            </div>

                            {/* COMMENT */}
                            <p className="text-gray-700 mb-6 italic break-words">
                                “{item.comment}”
                            </p>

                            {/* CUSTOMER NAME */}
                            <h4 className="font-semibold text-gray-900">
                                {item.full_name}
                            </h4>

                            {/* CREATED DATE */}
                            <span className="text-sm text-gray-500">
                                {item.created_at}
                            </span>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}