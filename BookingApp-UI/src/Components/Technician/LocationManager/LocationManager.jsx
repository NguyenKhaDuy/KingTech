import { Wrench, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function LocationManager() {
    const [allLocations, setAllLocations] = useState([]);
    const [techLocations, setTechLocations] = useState([]);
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

    /* LOAD ALL LOCATIONS */
    useEffect(() => {
        const controller = new AbortController();

        const fetchLocations = async () => {
            try {
                const res = await apiClient.get('/location/', {
                    signal: controller.signal,
                });

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const list = data.map((location) => ({
                    id: location.id_location,
                    name: `${location.ward} - ${location.district} - ${location.conscious}`,
                    ward: location.ward,
                    district: location.district,
                    conscious: location.conscious,
                }));

                if (!controller.signal.aborted) {
                    setAllLocations(list);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi load vị trí tổng:',
                    error.response?.data || error,
                );

                showToast(
                    error.response?.data?.message ||
                        'Không thể tải danh sách vị trí',
                    'error',
                );
            }
        };

        fetchLocations();

        return () => controller.abort();
    }, [showToast]);

    /* LOAD TECHNICIAN LOCATIONS */
    const loadTechLocations = useCallback(
        async (signal) => {
            if (!id_user) return;

            try {
                const res = await apiClient.get(
                    `/technician/profile/location/id=${encodeURIComponent(id_user)}`,
                    { signal },
                );

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const list = data.map((location) => ({
                    id: location.id_location,
                    name: `${location.ward} - ${location.district} - ${location.conscious}`,
                }));

                if (!signal?.aborted) {
                    setTechLocations(list);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    signal?.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi load vị trí thợ:',
                    error.response?.data || error,
                );

                showToast(
                    error.response?.data?.message ||
                        'Không thể tải vị trí của kỹ thuật viên',
                    'error',
                );
            }
        },
        [id_user, showToast],
    );

    useEffect(() => {
        if (!id_user) {
            setTechLocations([]);
            setSelected(null);
            return;
        }

        const controller = new AbortController();

        loadTechLocations(controller.signal);

        return () => controller.abort();
    }, [id_user, loadTechLocations]);

    /* SELECTED LOCATION */
    const selectedLocation =
        selected !== null
            ? allLocations.find(
                  (location) =>
                      String(location.id) === String(selected),
              )
            : null;

    /* CHECK EXISTING LOCATION */
    const isExistingLocation =
        selected !== null &&
        techLocations.some(
            (location) =>
                String(location.id) === String(selected),
        );

    /* ADD LOCATION */
    const addLocation = async () => {
        if (loading) return;

        if (!id_user) {
            showToast(
                'Không tìm thấy thông tin kỹ thuật viên',
                'error',
            );
            return;
        }

        if (selected === null || !selectedLocation) {
            showToast(
                'Vui lòng chọn vị trí trước!',
                'error',
            );
            return;
        }

        if (isExistingLocation) {
            showToast(
                'Vị trí này đã được thêm vào danh sách!',
                'warning',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user: id_user,
                id_location: selectedLocation.id,
            };

            await apiClient.post(
                '/technician/profile/location/',
                payload,
            );

            showToast(
                'Thêm vị trí thành công!',
                'success',
            );

            await loadTechLocations();
        } catch (error) {
            console.error(
                'Lỗi thêm vị trí:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Thêm vị trí thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    /* DELETE LOCATION */
    const deleteLocation = async () => {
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
                'Vui lòng chọn vị trí để xóa!',
                'error',
            );
            return;
        }

        const location = techLocations.find(
            (item) =>
                String(item.id) === String(selected),
        );

        if (!location) {
            showToast(
                'Vị trí này chưa thuộc thợ nên không thể xóa!',
                'warning',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user: id_user,
                id_location: location.id,
            };

            await apiClient.delete(
                '/technician/profile/location/',
                {
                    data: payload,
                },
            );

            showToast(
                'Xóa vị trí thành công!',
                'success',
            );

            await loadTechLocations();

            setSelected(null);
        } catch (error) {
            console.error(
                'Lỗi xóa vị trí:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Xóa vị trí thất bại',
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
                    Quản lý vị trí
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* TECHNICIAN LOCATIONS */}
                <div className="md:col-span-1 bg-white border rounded-xl shadow p-3">
                    <h3 className="font-semibold mb-3">
                        Vị trí của thợ
                    </h3>

                    {techLocations.length === 0 && (
                        <p className="text-sm text-gray-400 py-3">
                            Chưa có vị trí làm việc
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                        {techLocations.map((location) => (
                            <button
                                key={location.id}
                                type="button"
                                disabled={loading}
                                onClick={() =>
                                    setSelected(location.id)
                                }
                                className={`
                                    px-4 py-2 rounded-full
                                    text-sm border transition
                                    text-left
                                    disabled:opacity-50
                                    ${
                                        selected !== null &&
                                        String(selected) ===
                                            String(location.id)
                                            ? 'bg-orange-500 text-white border-orange-500'
                                            : 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
                                    }
                                `}
                            >
                                {location.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* EDIT PANEL */}
                <div className="md:col-span-2 p-5 bg-white border rounded-xl shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <Wrench className="text-orange-500 shrink-0" />

                        <span className="font-medium">
                            {selected !== null
                                ? techLocations.find(
                                      (location) =>
                                          String(location.id) ===
                                          String(selected),
                                  )?.name ||
                                  selectedLocation?.name ||
                                  'Vị trí mới'
                                : 'Chưa chọn'}
                        </span>
                    </div>

                    {/* SELECT LOCATION */}
                    <select
                        value={selected ?? ''}
                        disabled={loading}
                        onChange={(e) => {
                            const location = allLocations.find(
                                (item) =>
                                    String(item.id) ===
                                    e.target.value,
                            );

                            setSelected(location?.id ?? null);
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
                            Chọn vị trí
                        </option>

                        {allLocations.map((location) => (
                            <option
                                key={location.id}
                                value={location.id}
                            >
                                {location.name}
                            </option>
                        ))}
                    </select>

                    {/* ACTION BUTTONS */}
                    <div className="flex flex-wrap gap-3 mb-4">
                        <button
                            type="button"
                            onClick={addLocation}
                            disabled={
                                loading ||
                                selected === null ||
                                !selectedLocation ||
                                isExistingLocation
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

                            Thêm vị trí
                        </button>

                        <button
                            type="button"
                            onClick={deleteLocation}
                            disabled={
                                loading ||
                                selected === null ||
                                !isExistingLocation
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

                    {/* LOCATION MAP */}
                    <div className="w-full h-64 rounded-lg overflow-hidden border">
                        {selectedLocation ? (
                            <iframe
                                key={selectedLocation.id}
                                title="Location Map"
                                className="w-full h-full border-0"
                                loading="lazy"
                                src={`https://www.google.com/maps?q=${encodeURIComponent(
                                    selectedLocation.name,
                                )}&z=15&output=embed`}
                                allowFullScreen
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                                <span className="text-gray-500">
                                    Chọn vị trí để xem bản đồ
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <LoadingOverlay show={loading} />
        </div>
    );
}