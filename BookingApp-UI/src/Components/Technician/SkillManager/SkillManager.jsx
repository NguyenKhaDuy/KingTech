import { Wrench, Plus, Trash2 } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function SkillManager() {
    const [allSkills, setAllSkills] = useState([]);
    const [techSkills, setTechSkills] = useState([]);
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

    /* LOAD ALL SKILLS */
    useEffect(() => {
        const controller = new AbortController();

        const loadAllSkills = async () => {
            try {
                const res = await apiClient.get('/skill/', {
                    signal: controller.signal,
                });

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const list = data.map((skill) => ({
                    id: skill.id_skill,
                    name: skill.skill_name,
                }));

                if (!controller.signal.aborted) {
                    setAllSkills(list);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải danh sách kỹ năng:',
                    error.response?.data || error,
                );

                showToast(
                    error.response?.data?.message ||
                        'Không thể tải danh sách kỹ năng',
                    'error',
                );
            }
        };

        loadAllSkills();

        return () => controller.abort();
    }, [showToast]);

    /* LOAD TECHNICIAN SKILLS */
    const loadTechSkills = useCallback(
        async (signal) => {
            if (!id_user) return;

            try {
                const res = await apiClient.get(
                    `/technician/profile/skill/id=${encodeURIComponent(id_user)}`,
                    {
                        signal,
                    },
                );

                const data = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                const list = data.map((skill) => ({
                    id: skill.id_skill,
                    name: skill.skill_name,
                }));

                if (!signal?.aborted) {
                    setTechSkills(list);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    signal?.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải kỹ năng của thợ:',
                    error.response?.data || error,
                );

                showToast(
                    error.response?.data?.message ||
                        'Không thể tải kỹ năng của kỹ thuật viên',
                    'error',
                );
            }
        },
        [id_user, showToast],
    );

    useEffect(() => {
        if (!id_user) {
            setTechSkills([]);
            setSelected(null);
            return;
        }

        const controller = new AbortController();

        loadTechSkills(controller.signal);

        return () => controller.abort();
    }, [id_user, loadTechSkills]);

    /* SELECTED SKILL */
    const selectedSkill =
        selected !== null
            ? allSkills.find(
                  (skill) =>
                      String(skill.id) === String(selected),
              )
            : null;

    /* CHECK EXISTING SKILL */
    const existingSkill =
        selected !== null
            ? techSkills.find(
                  (skill) =>
                      String(skill.id) === String(selected),
              )
            : null;

    const isExistingSkill = Boolean(existingSkill);

    /* ADD SKILL */
    const addSkill = async () => {
        if (loading) return;

        if (!id_user) {
            showToast(
                'Không tìm thấy thông tin kỹ thuật viên',
                'error',
            );
            return;
        }

        if (selected === null || !selectedSkill) {
            showToast(
                'Vui lòng chọn kỹ năng trước!',
                'error',
            );
            return;
        }

        if (isExistingSkill) {
            showToast(
                'Kỹ năng này đã được thêm vào danh sách!',
                'warning',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user,
                id_skill: selectedSkill.id,
            };

            await apiClient.put(
                '/technician/profile/skill/',
                payload,
            );

            showToast(
                'Thêm kỹ năng thành công!',
                'success',
            );

            await loadTechSkills();
        } catch (error) {
            console.error(
                'Lỗi thêm kỹ năng:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Thêm kỹ năng thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    /* DELETE SKILL */
    const deleteSkill = async () => {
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
                'Vui lòng chọn kỹ năng để xóa!',
                'error',
            );
            return;
        }

        if (!existingSkill) {
            showToast(
                'Kỹ năng này chưa thuộc kỹ thuật viên!',
                'warning',
            );
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user,
                id_skill: existingSkill.id,
            };

            await apiClient.delete(
                '/technician/profile/skill/',
                {
                    data: payload,
                },
            );

            showToast(
                'Xóa kỹ năng thành công!',
                'success',
            );

            await loadTechSkills();

            setSelected(null);
        } catch (error) {
            console.error(
                'Lỗi xóa kỹ năng:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Xóa kỹ năng thất bại',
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
                    Quản lý kỹ năng
                </h2>
            </div>

            {/* CONTENT */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* TECHNICIAN SKILLS */}
                <div className="md:col-span-1 bg-white border rounded-xl shadow p-3">
                    <h3 className="font-semibold mb-3">
                        Kỹ năng của thợ
                    </h3>

                    {techSkills.length === 0 && (
                        <p className="text-sm text-gray-400 py-3">
                            Chưa có kỹ năng nào
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                        {techSkills.map((skill) => (
                            <button
                                key={skill.id}
                                type="button"
                                disabled={loading}
                                onClick={() =>
                                    setSelected(skill.id)
                                }
                                className={`
                                    px-4 py-2 rounded-full
                                    text-sm border transition
                                    text-left
                                    disabled:opacity-50
                                    ${
                                        selected !== null &&
                                        String(selected) ===
                                            String(skill.id)
                                            ? 'bg-orange-500 text-white border-orange-500'
                                            : 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
                                    }
                                `}
                            >
                                {skill.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* EDIT PANEL */}
                <div className="md:col-span-2 p-5 bg-white border rounded-xl shadow-sm">
                    {/* TITLE */}
                    <div className="flex items-center gap-3 mb-3">
                        <Wrench className="text-orange-500 shrink-0" />

                        <span className="font-medium">
                            {selected !== null
                                ? existingSkill?.name ||
                                  selectedSkill?.name ||
                                  'Kỹ năng mới'
                                : 'Chưa chọn'}
                        </span>
                    </div>

                    {/* SELECT SKILL */}
                    <select
                        value={selected ?? ''}
                        disabled={loading}
                        onChange={(e) => {
                            const skill = allSkills.find(
                                (item) =>
                                    String(item.id) ===
                                    e.target.value,
                            );

                            setSelected(skill?.id ?? null);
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
                            Chọn kỹ năng
                        </option>

                        {allSkills.map((skill) => (
                            <option
                                key={skill.id}
                                value={skill.id}
                            >
                                {skill.name}
                            </option>
                        ))}
                    </select>

                    {/* ACTION BUTTONS */}
                    <div className="flex flex-wrap gap-3 mb-4">
                        <button
                            type="button"
                            onClick={addSkill}
                            disabled={
                                loading ||
                                selected === null ||
                                !selectedSkill ||
                                isExistingSkill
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

                            Thêm kỹ năng
                        </button>

                        <button
                            type="button"
                            onClick={deleteSkill}
                            disabled={
                                loading ||
                                selected === null ||
                                !isExistingSkill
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

                    {/* SKILL PREVIEW */}
                    <div className="w-full h-40 bg-gray-200 flex items-center justify-center rounded-lg">
                        <span className="text-gray-600">
                            [ Skill Preview ]
                        </span>
                    </div>
                </div>
            </div>

            {/* LOADING */}
            <LoadingOverlay show={loading} />
        </div>
    );
}