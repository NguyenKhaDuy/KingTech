import { useEffect, useState } from 'react';
import { useToast } from '../../../Context/ToastContext';
import { formatDateForInput } from '../../../utils/formatDate.js';
import apiClient from '../../../utils/apiClient';

export default function ProfileInfo({ profile, onProfileUpdated }) {
    const [formData, setFormData] = useState({});
    const [originalData, setOriginalData] = useState({});
    const [loading, setLoading] = useState(false);

    const { showToast } = useToast();

    /* INIT FORM */
    useEffect(() => {
        if (!profile) return;

        const data = {
            full_name: profile.full_name || '',
            phone_number: profile.phone_number || '',
            email: profile.email || '',
            gender: profile.gender || '',
            address: profile.address || '',
            date_of_birth: formatDateForInput(profile.dob) || '',
        };

        setFormData(data);
        setOriginalData(data);
    }, [profile]);

    /* CHECK CHANGE */
    const isDirty = Object.keys(originalData).some(
        (key) => formData[key] !== originalData[key],
    );

    /* HANDLE CHANGE */
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    /* UPDATE PROFILE */
    const handleSubmit = async () => {
        if (!isDirty || loading) return;

        if (!profile?.id_user) {
            showToast('Không tìm thấy thông tin người dùng', 'error');
            return;
        }

        if (!formData.full_name?.trim()) {
            showToast('Vui lòng nhập họ và tên', 'error');
            return;
        }

        if (!formData.phone_number?.trim()) {
            showToast('Vui lòng nhập số điện thoại', 'error');
            return;
        }

        try {
            setLoading(true);

            const payload = {
                id_user: profile.id_user,
                full_name: formData.full_name.trim(),
                phone_number: formData.phone_number.trim(),
                address: formData.address.trim(),
                gender: formData.gender,
                dob: formData.date_of_birth,
            };

            const res = await apiClient.put(
                '/customer/profile/',
                payload,
            );

            setOriginalData({ ...formData });

            showToast(
                res.data?.message || 'Cập nhật thông tin thành công',
                'success',
            );

            // Reload profile ở component cha
            if (onProfileUpdated) {
                try {
                    await onProfileUpdated();
                } catch (error) {
                    console.error('Lỗi tải lại hồ sơ:', error);
                }
            }
        } catch (error) {
            showToast(
                error.response?.data?.message ||
                    'Cập nhật thông tin thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    if (!profile) return null;

    return (
        <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-xl font-bold mb-4">
                Thông tin cá nhân
            </h2>

            <div className="grid md:grid-cols-2 gap-4">
                {/* HỌ VÀ TÊN */}
                <div>
                    <label className="text-sm text-gray-500">
                        Họ và tên
                    </label>

                    <input
                        name="full_name"
                        value={formData.full_name ?? ''}
                        onChange={handleChange}
                        disabled={loading}
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500
                            disabled:bg-gray-100
                        "
                    />
                </div>

                {/* SỐ ĐIỆN THOẠI */}
                <div>
                    <label className="text-sm text-gray-500">
                        Số điện thoại
                    </label>

                    <input
                        type="tel"
                        name="phone_number"
                        value={formData.phone_number ?? ''}
                        onChange={handleChange}
                        disabled={loading}
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500
                            disabled:bg-gray-100
                        "
                    />
                </div>

                {/* NGÀY SINH */}
                <div>
                    <label className="text-sm text-gray-500">
                        Ngày sinh
                    </label>

                    <div className="relative">
                        {/* Hiển thị DD/MM/YYYY */}
                        <input
                            type="text"
                            value={
                                formData.date_of_birth
                                    ? formData.date_of_birth
                                          .split('-')
                                          .reverse()
                                          .join('/')
                                    : ''
                            }
                            readOnly
                            disabled={loading}
                            onClick={(e) => {
                                const dateInput =
                                    e.currentTarget.nextElementSibling;

                                if (dateInput?.showPicker) {
                                    dateInput.showPicker();
                                } else {
                                    dateInput?.click();
                                }
                            }}
                            placeholder="DD/MM/YYYY"
                            className="
                                mt-1 w-full p-4 rounded-xl
                                border border-gray-300
                                outline-orange-500
                                cursor-pointer
                                disabled:bg-gray-100
                            "
                        />

                        {/* INPUT DATE */}
                        <input
                            type="date"
                            name="date_of_birth"
                            value={formData.date_of_birth || ''}
                            onChange={handleChange}
                            disabled={loading}
                            className="
                                absolute right-3 top-1/2
                                opacity-0 w-8 h-8 cursor-pointer
                            "
                        />
                    </div>
                </div>

                {/* GIỚI TÍNH */}
                <div>
                    <label className="text-sm text-gray-500">
                        Giới tính
                    </label>

                    <input
                        name="gender"
                        value={formData.gender ?? ''}
                        onChange={handleChange}
                        disabled={loading}
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500
                            disabled:bg-gray-100
                        "
                    />
                </div>

                {/* ĐỊA CHỈ */}
                <div className="md:col-span-2">
                    <label className="text-sm text-gray-500">
                        Địa chỉ
                    </label>

                    <input
                        name="address"
                        value={formData.address ?? ''}
                        onChange={handleChange}
                        disabled={loading}
                        className="
                            mt-1 w-full p-4 rounded-xl
                            border border-gray-300
                            outline-orange-500
                            disabled:bg-gray-100
                        "
                    />
                </div>
            </div>

            {/* SAVE BUTTON */}
            <button
                type="button"
                onClick={handleSubmit}
                disabled={!isDirty || loading}
                className={`
                    mt-5 w-full py-3 rounded-xl
                    font-semibold transition
                    ${
                        isDirty && !loading
                            ? 'bg-orange-500 text-white hover:bg-orange-600'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }
                `}
            >
                {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
        </div>
    );
}