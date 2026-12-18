import { useEffect, useState } from 'react';
import { Search, Wrench } from 'lucide-react';
import apiClient from '../../../utils/apiClient';

export default function TechnicianFilter({
    selectedSkill,
    onSelectSkill,
    selectedService,
    onSelectService,
    keyword,
    onKeywordChange,
}) {
    const [skills, setSkills] = useState(['Tất cả']);
    const [services, setServices] = useState(['Tất cả']);

    useEffect(() => {
        const controller = new AbortController();

        /* FETCH SKILLS */
        const fetchSkills = async () => {
            try {
                const res = await apiClient.get('/skill/', {
                    signal: controller.signal,
                });

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const skillNames = data
                    .map((s) => s.skill_name)
                    .filter(Boolean);

                if (!controller.signal.aborted) {
                    setSkills([
                        ...new Set(['Tất cả', ...skillNames]),
                    ]);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi lấy skill:',
                    error.response?.data || error,
                );
            }
        };

        /* FETCH SERVICES */
        const fetchServices = async () => {
            try {
                const res = await apiClient.get('/service/all/', {
                    signal: controller.signal,
                });

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const serviceNames = data
                    .map((s) => s.nameService)
                    .filter(Boolean);

                if (!controller.signal.aborted) {
                    setServices([
                        ...new Set(['Tất cả', ...serviceNames]),
                    ]);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi lấy service:',
                    error.response?.data || error,
                );
            }
        };

        /* LOAD DATA */
        fetchSkills();
        fetchServices();

        return () => controller.abort();
    }, []);

    return (
        <div className="max-w-6xl mx-auto px-6 mt-10 space-y-6">
            {/* SEARCH */}
            <div className="relative">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />

                <input
                    type="text"
                    value={keyword ?? ''}
                    onChange={(e) =>
                        onKeywordChange(e.target.value)
                    }
                    placeholder="Tìm kiếm tên thợ..."
                    className="
                        w-full pl-12 pr-5 py-3.5 rounded-2xl
                        border border-gray-200 bg-white shadow-sm
                        focus:outline-none focus:ring-2
                        focus:ring-orange-400 transition
                    "
                />
            </div>

            {/* SKILL */}
            <div>
                <p className="text-sm font-semibold text-gray-600 mb-2">
                    Kỹ năng
                </p>

                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                    {skills.map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => onSelectSkill(s)}
                            className={`
                                px-5 py-2.5 rounded-full
                                text-sm font-medium
                                whitespace-nowrap transition-all
                                ${
                                    selectedSkill === s
                                        ? 'bg-orange-500 text-white shadow-md scale-[1.03]'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-400 hover:text-orange-500'
                                }
                            `}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* SERVICE */}
            <div>
                <p className="text-sm font-semibold text-gray-600 mb-2 flex items-center gap-1">
                    <Wrench className="w-4 h-4" />
                    Dịch vụ
                </p>

                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
                    {services.map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => onSelectService(s)}
                            className={`
                                px-5 py-2.5 rounded-full
                                text-sm font-medium
                                whitespace-nowrap transition-all
                                ${
                                    selectedService === s
                                        ? 'bg-orange-500 text-white shadow-md scale-[1.03]'
                                        : 'bg-white text-gray-700 border border-gray-200 hover:border-orange-400 hover:text-orange-500'
                                }
                            `}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}