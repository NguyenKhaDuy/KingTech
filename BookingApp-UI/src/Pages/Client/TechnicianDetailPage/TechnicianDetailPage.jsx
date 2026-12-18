import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';

import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import TechnicianProfileHeader from '../../../Components/Client/TechnicianProfileHeader/TechnicianProfileHeader';
import TechnicianInfoCard from '../../../Components/Client/TechnicianInfoCard/TechnicianInfoCard';
import TechnicianSkills from '../../../Components/Client/TechnicianSkills/TechnicianSkills';
import TechnicianReviews from '../../../Components/Client/TechnicianReviews/TechnicianReviews';
import TechnicianCalendar from '../../../Components/Client/TechnicianCalendar/TechnicianCalendar';
import TechnicianMap from '../../../Components/Client/TechnicianMap/TechnicianMap';
import TechnicianService from '../../../Components/Client/TechnicianService/TechnicianService';

import apiClient from '../../../utils/apiClient';

export default function TechnicianDetailPage() {
    const { id_user } = useParams();

    const [techData, setTechData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    /* FETCH TECHNICIAN DETAIL */
    useEffect(() => {
        const controller = new AbortController();

        const fetchTechnicianDetail = async () => {
            setError(null);
            setTechData(null);

            if (!id_user) {
                setError('Không tìm thấy ID kỹ thuật viên');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                const res = await apiClient.get(
                    `/detail-technician/id=${encodeURIComponent(id_user)}`,
                    {
                        signal: controller.signal,
                    },
                );

                if (controller.signal.aborted) return;

                const data = res.data?.data;

                if (!data) {
                    setError('Không tìm thấy kỹ thuật viên');
                    return;
                }

                setTechData(data);
            } catch (err) {
                if (
                    err.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải thông tin kỹ thuật viên:',
                    err.response?.data || err,
                );

                setError(
                    err.response?.data?.message ||
                        'Không thể tải thông tin kỹ thuật viên',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchTechnicianDetail();

        return () => controller.abort();
    }, [id_user]);

    /* LOADING */
    if (loading) {
        return <LoadingOverlay show={loading} />;
    }

    /* ERROR */
    if (error || !techData) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
                <div className="bg-white rounded-2xl shadow-sm p-8 text-center max-w-md w-full">
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">
                        Không thể hiển thị thông tin
                    </h2>

                    <p className="text-sm text-red-500">
                        {error || 'Không tìm thấy kỹ thuật viên'}
                    </p>
                </div>
            </div>
        );
    }

    /* UI */
    return (
        <div className="bg-gray-100 min-h-screen p-4 md:p-8 space-y-6">
            <TechnicianProfileHeader tech={techData} />

            <TechnicianInfoCard tech={techData} />

            <TechnicianSkills
                skills={techData.nameSkillTechnician || []}
            />

            <TechnicianService
                services={techData.technicianServiceDTOS || []}
            />

            <TechnicianCalendar
                schedules={techData.technicianScheduleDTOS || []}
            />

            <TechnicianMap
                locations={techData.locationTechnicianDTOS || []}
            />

            <TechnicianReviews
                ratings={techData.ratingDTOS || []}
            />
        </div>
    );
}