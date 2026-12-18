import { useState, useEffect } from 'react';
import apiClient from '../../../utils/apiClient';

export default function Services() {
    const [services, setServices] = useState([]);

    /* FETCH SERVICES */
    useEffect(() => {
        const controller = new AbortController();

        const fetchServices = async () => {
            try {
                const res = await apiClient.get('/service/all/', {
                    signal: controller.signal,
                });

                const allServices = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                // Xáo trộn danh sách dịch vụ
                const shuffled = [...allServices];

                for (let i = shuffled.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));

                    [shuffled[i], shuffled[j]] = [
                        shuffled[j],
                        shuffled[i],
                    ];
                }

                if (!controller.signal.aborted) {
                    setServices(shuffled.slice(0, 4));
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Failed to fetch services:',
                    error.response?.data || error,
                );
            }
        };

        fetchServices();

        return () => controller.abort();
    }, []);

    /* GET IMAGE SOURCE */
    const getImageSrc = (icon) => {
        if (!icon || typeof icon !== 'string') return '';

        if (icon.startsWith('data:image')) {
            return icon;
        }

        if (icon.startsWith('/9j/')) {
            return `data:image/jpeg;base64,${icon}`;
        }

        if (icon.startsWith('iVBOR')) {
            return `data:image/png;base64,${icon}`;
        }

        return `data:image/jpeg;base64,${icon}`;
    };

    return (
        <section className="py-28 bg-gradient-to-b from-white via-gray-50 to-gray-100">
            <div className="max-w-7xl mx-auto px-6">
                {/* HEADER */}
                <div className="text-center mb-20">
                    <h2 className="text-5xl font-extrabold text-gray-900 tracking-tight">
                        Dịch Vụ Nổi Bật
                    </h2>

                    <p className="mt-5 text-gray-600 text-lg">
                        Chuẩn kỹ thuật – Phục vụ tận tâm
                    </p>
                </div>

                {/* SERVICES LIST */}
                <div className="grid gap-10 justify-center grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
                    {services.map((service, index) => (
                        <div
                            key={service.id_service ?? index}
                            className="
                                relative group overflow-hidden rounded-3xl
                                bg-white/70 backdrop-blur-xl
                                border border-white/60
                                shadow-lg hover:shadow-2xl
                                transition-all duration-500
                                hover:-translate-y-3
                                w-[260px]
                            "
                        >
                            {/* HOVER BACKGROUND */}
                            <div
                                className="
                                    absolute inset-0
                                    bg-gradient-to-br
                                    from-blue-500/10
                                    to-indigo-600/10
                                    opacity-0
                                    group-hover:opacity-100
                                    transition
                                "
                            />

                            {/* NUMBER */}
                            <span className="absolute -top-6 -right-4 text-8xl font-extrabold text-gray-200/40">
                                {index + 1}
                            </span>

                            {/* SERVICE CONTENT */}
                            <div className="relative z-10 h-48 flex flex-col items-center justify-center gap-4">
                                {service.icon && (
                                    <img
                                        src={getImageSrc(service.icon)}
                                        alt={service.nameService}
                                        loading="lazy"
                                        className="
                                            w-16 h-16 object-contain
                                            transition-transform duration-300
                                            group-hover:scale-110
                                        "
                                    />
                                )}

                                <h3
                                    className="
                                        text-2xl font-extrabold
                                        text-gray-900 text-center
                                        group-hover:text-orange-700
                                        transition
                                    "
                                >
                                    {service.nameService}
                                </h3>
                            </div>

                            {/* BOTTOM ANIMATION */}
                            <div className="relative h-1 overflow-hidden">
                                <div
                                    className="
                                        absolute inset-0 w-0 rounded-full
                                        bg-gradient-to-r
                                        from-orange-500
                                        via-orange-400
                                        to-indigo-600
                                        group-hover:w-full
                                        transition-all duration-500
                                    "
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}