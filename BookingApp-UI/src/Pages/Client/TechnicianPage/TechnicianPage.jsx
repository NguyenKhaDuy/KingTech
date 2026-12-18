import React, {
    Fragment,
    useEffect,
    useState,
    useMemo,
} from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import TechnicianHero from '../../../Components/Client/TechnicianHero/TechnicianHero';
import TechnicianFilter from '../../../Components/Client/TechnicianFilter/TechnicianFilter';
import TechnicianGrid from '../../../Components/Client/TechnicianGrid/TechnicianGrid';

import apiClient from '../../../utils/apiClient';

export default function TechnicianPage() {
    /* URL PARAMS */
    const [searchParams] = useSearchParams();

    const serviceIdFromUrl = searchParams.get('service');
    const serviceNameFromUrl = searchParams.get('serviceName');

    /* FILTER STATES */
    const [selectedSkill, setSelectedSkill] = useState('Tất cả');

    const [selectedService, setSelectedService] = useState(
        serviceNameFromUrl || 'Tất cả',
    );

    const [keyword, setKeyword] = useState('');

    /* DATA STATES */
    const [loading, setLoading] = useState(false);
    const [technicians, setTechnicians] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');

    /* PAGINATION */
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPage, setTotalPage] = useState(0);
    const [reloadKey, setReloadKey] = useState(0);

    /* UPDATE FILTER FROM URL */
    useEffect(() => {
        setSelectedService(
            serviceNameFromUrl || 'Tất cả',
        );

        setCurrentPage(1);
    }, [serviceIdFromUrl, serviceNameFromUrl]);

    /* FORMAT AVATAR */
    const getAvatarSrc = (avatar) => {
        if (!avatar || typeof avatar !== 'string') {
            return null;
        }

        if (avatar.startsWith('data:image/')) {
            return avatar;
        }

        if (avatar.startsWith('iVBOR')) {
            return `data:image/png;base64,${avatar}`;
        }

        return `data:image/jpeg;base64,${avatar}`;
    };

    /* FETCH TECHNICIANS */
    useEffect(() => {
        const controller = new AbortController();

        const fetchTechnicians = async () => {
            try {
                setLoading(true);
                setErrorMessage('');

                const res = await apiClient.get(
                    '/all/technician/',
                    {
                        params: {
                            pageNo: currentPage,
                        },
                        signal: controller.signal,
                    },
                );

                if (controller.signal.aborted) return;

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                /* MAP BACKEND TO UI MODEL */
                const mapped = data.map((technician) => ({
                    id: technician.id_user,

                    name: technician.full_name || '',

                    avatar: getAvatarSrc(
                        technician.avatarBase64,
                    ),

                    skills: Array.isArray(
                        technician.nameSkillTechnician,
                    )
                        ? technician.nameSkillTechnician
                        : [],

                    services: Array.isArray(
                        technician.technicianServiceDTOS,
                    )
                        ? technician.technicianServiceDTOS
                              .map((item) => item.name_service)
                              .filter(Boolean)
                        : [],

                    rating: technician.total_star ?? 0,

                    location: technician.working_area || '',
                }));

                setTechnicians(mapped);

                const pages = Number(
                    res.data?.total_page ?? 0,
                );

                setTotalPage(
                    Number.isInteger(pages) && pages >= 0
                        ? pages
                        : 0,
                );
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi lấy danh sách kỹ thuật viên:',
                    error.response?.data || error,
                );

                setTechnicians([]);
                setTotalPage(0);

                setErrorMessage(
                    error.response?.data?.message ||
                        'Không thể tải danh sách kỹ thuật viên',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchTechnicians();

        return () => controller.abort();
    }, [currentPage, reloadKey]);

    /* HANDLE FILTER */
    const handleSelectSkill = (skill) => {
        setSelectedSkill(skill);
        setCurrentPage(1);
    };

    const handleSelectService = (service) => {
        setSelectedService(service);
        setCurrentPage(1);
    };

    const handleKeywordChange = (value) => {
        setKeyword(value);
        setCurrentPage(1);
    };

    /* FILTER TECHNICIANS */
    const filtered = useMemo(() => {
        const searchKeyword = keyword
            .trim()
            .toLowerCase();

        return technicians.filter((technician) => {
            /* FILTER SKILL */
            const matchSkill =
                selectedSkill === 'Tất cả' ||
                technician.skills.includes(selectedSkill);

            /* FILTER SERVICE */
            const matchService =
                selectedService === 'Tất cả' ||
                technician.services.some(
                    (service) =>
                        service?.toLowerCase() ===
                        selectedService?.toLowerCase(),
                );

            /* FILTER KEYWORD */
            const matchKeyword =
                !searchKeyword ||
                technician.name
                    ?.toLowerCase()
                    .includes(searchKeyword);

            return (
                matchSkill &&
                matchService &&
                matchKeyword
            );
        });
    }, [
        technicians,
        selectedSkill,
        selectedService,
        keyword,
    ]);

    return (
        <Fragment>
            {/* HERO */}
            <TechnicianHero />

            {/* FILTER */}
            <TechnicianFilter
                selectedSkill={selectedSkill}
                onSelectSkill={handleSelectSkill}
                selectedService={selectedService}
                onSelectService={handleSelectService}
                keyword={keyword}
                onKeywordChange={handleKeywordChange}
            />

            {/* ERROR MESSAGE */}
            {!loading && errorMessage ? (
                <div className="container mx-auto px-4 py-12">
                    <div className="max-w-md mx-auto bg-white border border-gray-100 rounded-2xl shadow-sm p-8 text-center">
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            Không thể tải dữ liệu
                        </h3>

                        <p className="text-sm text-gray-500 mb-5">
                            {errorMessage}
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                setReloadKey((prev) => prev + 1)
                            }
                            className="px-5 py-2.5 rounded-xl bg-orange-500 text-white font-medium hover:bg-orange-600 transition"
                        >
                            Thử lại
                        </button>
                    </div>
                </div>
            ) : (
                /* TECHNICIAN GRID */
                <TechnicianGrid list={filtered} />
            )}

            {/* PAGINATION */}
            {totalPage > 0 && (
                <div className="flex flex-wrap justify-center items-center gap-2 mb-12 px-4">
                    {/* PREVIOUS */}
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((prev) =>
                                Math.max(prev - 1, 1),
                            )
                        }
                        disabled={
                            loading || currentPage <= 1
                        }
                        aria-label="Trang trước"
                        className="
                            flex items-center justify-center
                            w-10 h-10 rounded-lg
                            bg-gray-200
                            hover:bg-orange-100
                            hover:text-orange-500
                            transition
                            disabled:opacity-40
                            disabled:cursor-not-allowed
                        "
                    >
                        <ChevronLeft size={20} />
                    </button>

                    {/* PAGE NUMBERS */}
                    {Array.from({
                        length: totalPage,
                    }).map((_, index) => {
                        const page = index + 1;

                        return (
                            <button
                                key={page}
                                type="button"
                                disabled={loading}
                                onClick={() =>
                                    setCurrentPage(page)
                                }
                                className={`
                                    px-4 py-2
                                    rounded-lg transition
                                    disabled:cursor-not-allowed
                                    ${
                                        page === currentPage
                                            ? 'bg-orange-500 text-white'
                                            : 'bg-gray-200 hover:bg-gray-300'
                                    }
                                `}
                            >
                                {page}
                            </button>
                        );
                    })}

                    {/* NEXT */}
                    <button
                        type="button"
                        onClick={() =>
                            setCurrentPage((prev) =>
                                Math.min(
                                    prev + 1,
                                    totalPage,
                                ),
                            )
                        }
                        disabled={
                            loading ||
                            currentPage >= totalPage
                        }
                        aria-label="Trang sau"
                        className="
                            flex items-center justify-center
                            w-10 h-10 rounded-lg
                            bg-gray-200
                            hover:bg-orange-100
                            hover:text-orange-500
                            transition
                            disabled:opacity-40
                            disabled:cursor-not-allowed
                        "
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}

            {/* LOADING */}
            <LoadingOverlay show={loading} />
        </Fragment>
    );
}