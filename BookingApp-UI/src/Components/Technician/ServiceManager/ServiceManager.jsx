import { Briefcase, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function ServiceManager() {
    const [allServices, setAllServices] = useState([]);
    const [techServices, setTechServices] = useState([]);
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(false);

    const { showToast } = useToast();

    /* GET TECHNICIAN ID */
    const getTechnicianId = () => {
        try {
            const localUser = localStorage.getItem('user');

            if (!localUser) return null;

            return JSON.parse(localUser)?.id_user ?? null;
        } catch {
            return null;
        }
    };

    const id_user = getTechnicianId();

    /* LOAD ALL SERVICES */
    useEffect(() => {
        const controller = new AbortController();

        const loadAllServices = async () => {
            try {
                const res = await apiClient.get('/service/all/', {
                    signal: controller.signal,
                });

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const list = data.map((service) => ({
                    id: service.id_service,
                    name: service.nameService,
                }));

                if (!controller.signal.aborted) {
                    setAllServices(list);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải danh sách dịch vụ:',
                    error.response?.data || error,
                );

                showToast(
                    error.response?.data?.message ||
                        'Không thể tải danh sách dịch vụ',
                    'error',
                );
            }
        };

        loadAllServices();

        return () => controller.abort();
    }, [showToast]);

    /* LOAD TECHNICIAN SERVICES */
    const loadTechServices = useCallback(
        async (signal) => {
            if (!id_user) return;

            try {
                const res = await apiClient.get(
                    `/technician/profile/service/id=${encodeURIComponent(id_user)}`,
                    {
                        signal,
                    },
                );

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const list = data.map((service) => ({
                    id: service.id_service,
                    name: service.nameService,
                }));

                if (!signal?.aborted) {
                    setTechServices(list);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    signal?.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải dịch vụ của thợ:',
                    error.response?.data || error,
                );

                showToast(
                    error.response?.data?.message ||
                        'Không thể tải dịch vụ của kỹ thuật viên',
                    'error',
                );
            }
        },
        [id_user, showToast],
    );

    useEffect(() => {
        if (!id_user) {
            setTechServices([]);
            setSelected(null);
            return;
        }

        const controller = new AbortController();

        loadTechServices(controller.signal);

        return () => controller.abort();
    }, [id_user, loadTechServices]);

    /* SELECTED SERVICE */
    const selectedService =
        selected !== null
            ? allServices.find(
                  (service) =>
                      String(service.id) === String(selected),
              )
            : null;

    /* CHECK EXISTING SERVICE */
    const existingService =
        selected !== null
            ? techServices.find(
                  (service) =>
                      String(service.id) === String(selected),
              )
            : null;

    const isExistingService = Boolean(existingService);

    /* ADD SERVICE */
    const addService = async () => {
        if (loading) return;

        if (!id_user) {
            showToast(
                'Không tìm thấy thông tin kỹ thuật viên',
                'error',
            );
            return;
        }

        if (selected === null || !selectedService) {
            showToast(
                'Vui lòng chọn dịch vụ!',
                'error',
            );
            return;
        }

        if (isExistingService) {
            showToast(
                'Dịch vụ này đã được thêm vào danh sách!',
                'warning',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user,
                id_service: selectedService.id,
            };

            await apiClient.put(
                '/technician/profile/service/',
                payload,
            );

            showToast(
                'Thêm dịch vụ thành công!',
                'success',
            );

            await loadTechServices();
        } catch (error) {
            console.error(
                'Lỗi thêm dịch vụ:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Thêm dịch vụ thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    /* DELETE SERVICE */
    const deleteService = async () => {
        if (loading) return;

        if (!id_user) {
            showToast(
                'Không tìm thấy thông tin kỹ thuật viên',
                'error',
            );
            return;
        }

        if (selected === null) {
            showToast(
                'Vui lòng chọn dịch vụ để xóa!',
                'error',
            );
            return;
        }

        if (!existingService) {
            showToast(
                'Dịch vụ này chưa thuộc kỹ thuật viên!',
                'warning',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user,
                id_service: existingService.id,
            };

            await apiClient.delete(
                '/technician/profile/service/',
                {
                    data: payload,
                },
            );

            showToast(
                'Xóa dịch vụ thành công!',
                'success',
            );

            await loadTechServices();

            setSelected(null);
        } catch (error) {
            console.error(
                'Lỗi xóa dịch vụ:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Xóa dịch vụ thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl">
            {/* HEADER */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-800">
                    Quản lý dịch vụ
                </h2>
            </div>

            {/* CONTENT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* LEFT PANEL */}
                <div className="md:col-span-1 bg-white border rounded-xl shadow p-3">
                    <h3 className="font-semibold mb-3">
                        Dịch vụ của thợ
                    </h3>

                    {techServices.length === 0 && (
                        <p className="text-sm text-gray-400 py-3">
                            Chưa có dịch vụ nào
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                        {techServices.map((service) => (
                            <button
                                key={service.id}
                                type="button"
                                disabled={loading}
                                onClick={() =>
                                    setSelected(service.id)
                                }
                                className={`
                                    px-4 py-2 rounded-full
                                    text-sm border transition
                                    text-left
                                    disabled:opacity-50
                                    ${
                                        selected !== null &&
                                        String(selected) ===
                                            String(service.id)
                                            ? 'bg-orange-500 text-white border-orange-500'
                                            : 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
                                    }
                                `}
                            >
                                {service.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* RIGHT PANEL */}
                <div className="md:col-span-2 p-5 bg-white border rounded-xl shadow-sm">
                    {/* TITLE */}
                    <div className="flex items-center gap-3 mb-3">
                        <Briefcase className="text-orange-500 shrink-0" />

                        <span className="font-medium">
                            {selected !== null
                                ? existingService?.name ||
                                  selectedService?.name ||
                                  'Dịch vụ mới'
                                : 'Chưa chọn'}
                        </span>
                    </div>

                    {/* SELECT */}
                    <select
                        value={selected ?? ''}
                        disabled={loading}
                        onChange={(e) => {
                            const service = allServices.find(
                                (item) =>
                                    String(item.id) ===
                                    e.target.value,
                            );

                            setSelected(service?.id ?? null);
                        }}
                        className="
                            w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500 mb-4
                            cursor-pointer pr-8
                            disabled:bg-gray-100
                        "
                    >
                        <option value="">
                            Chọn dịch vụ
                        </option>

                        {allServices.map((service) => (
                            <option
                                key={service.id}
                                value={service.id}
                            >
                                {service.name}
                            </option>
                        ))}
                    </select>

                    {/* ACTIONS */}
                    <div className="flex flex-wrap gap-3 mb-4">
                        <button
                            type="button"
                            onClick={addService}
                            disabled={
                                loading ||
                                selected === null ||
                                !selectedService ||
                                isExistingService
                            }
                            className="
                                flex items-center gap-2
                                bg-orange-500 hover:bg-orange-600
                                text-white px-4 py-2 rounded-lg
                                transition
                                disabled:opacity-50
                                disabled:cursor-not-allowed
                            "
                        >
                            <Plus size={18} />

                            Thêm dịch vụ
                        </button>

                        <button
                            type="button"
                            onClick={deleteService}
                            disabled={
                                loading ||
                                selected === null ||
                                !isExistingService
                            }
                            className="
                                flex items-center gap-2
                                bg-red-500 hover:bg-red-600
                                text-white px-5 py-2 rounded-lg
                                transition
                                disabled:opacity-50
                                disabled:cursor-not-allowed
                            "
                        >
                            <Trash2 size={18} />

                            Xóa
                        </button>
                    </div>

                    {/* PREVIEW */}
                    <div className="w-full h-40 bg-gray-200 flex items-center justify-center rounded-lg">
                        <span className="text-gray-600">
                            [ Service Preview ]
                        </span>
                    </div>
                </div>
            </div>

            {/* LOADING */}
            <LoadingOverlay show={loading} />
        </div>
    );
}