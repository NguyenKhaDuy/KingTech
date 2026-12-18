import {
    User,
    Lock,
    Settings,
    Camera,
    Mail,
    HelpCircle,
} from 'lucide-react';

import { useRef, useState } from 'react';
import avatarDefault from '../../../assets/default-avatar.jpg';
import { useToast } from '../../../Context/ToastContext';
import apiClient from '../../../utils/apiClient';

export function ProfileSidebar({
    active,
    setActive,
    profile,
    onAvatarUpdated,
}) {
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);

    const { showToast } = useToast();

    const avatarSrc = profile?.avatarBase64
        ? `data:image/jpeg;base64,${profile.avatarBase64}`
        : avatarDefault;

    /* CLICK AVATAR */
    const handleAvatarClick = () => {
        if (uploading) return;

        fileInputRef.current?.click();
    };

    /* UPLOAD AVATAR */
    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];

        if (!file || uploading) return;

        if (!profile?.id_user) {
            showToast(
                'Không tìm thấy thông tin người dùng',
                'error',
            );

            e.target.value = '';
            return;
        }

        if (!file.type.startsWith('image/')) {
            showToast('Vui lòng chọn tệp hình ảnh', 'error');

            e.target.value = '';
            return;
        }

        try {
            setUploading(true);

            const formData = new FormData();

            formData.append('id_user', profile.id_user);
            formData.append('avatar', file);

            const res = await apiClient.put(
                '/customer/profile/avatar/',
                formData,
            );

            showToast(
                res.data?.message ||
                    'Cập nhật ảnh đại diện thành công',
                'success',
            );

            /* RELOAD PROFILE */
            if (onAvatarUpdated) {
                try {
                    await onAvatarUpdated();
                } catch (error) {
                    console.error(
                        'Lỗi tải lại thông tin cá nhân:',
                        error,
                    );
                }
            }
        } catch (error) {
            console.error(
                'Lỗi cập nhật ảnh đại diện:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Cập nhật ảnh thất bại',
                'error',
            );
        } finally {
            setUploading(false);

            // Cho phép chọn lại cùng một ảnh
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <aside className="hidden md:flex flex-col w-64 bg-white border rounded-xl shadow p-6 h-fit sticky top-24">
            {/* AVATAR + INFO */}
            <div className="flex flex-col items-center text-center mb-10 relative">
                <button
                    type="button"
                    onClick={handleAvatarClick}
                    disabled={uploading}
                    aria-label="Thay đổi ảnh đại diện"
                    className="
                        relative cursor-pointer group
                        rounded-full
                        disabled:cursor-not-allowed
                    "
                >
                    <img
                        src={avatarSrc}
                        alt="Ảnh đại diện"
                        className="
                            w-20 h-20 rounded-full
                            border-4 border-orange-500
                            shadow object-cover
                        "
                    />

                    {/* CAMERA OVERLAY */}
                    {!uploading && (
                        <div
                            className="
                                absolute inset-0 bg-black/40
                                rounded-full flex items-center
                                justify-center opacity-0
                                group-hover:opacity-100
                                transition
                            "
                        >
                            <Camera className="text-white w-6 h-6" />
                        </div>
                    )}

                    {/* UPLOADING OVERLAY */}
                    {uploading && (
                        <div
                            className="
                                absolute inset-0 bg-black/40
                                rounded-full flex items-center
                                justify-center
                            "
                        >
                            <div
                                className="
                                    w-7 h-7 border-2
                                    border-white
                                    border-t-transparent
                                    rounded-full animate-spin
                                "
                            />
                        </div>
                    )}
                </button>

                {/* FILE INPUT */}
                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    disabled={uploading}
                    className="hidden"
                />

                {uploading && (
                    <p className="text-xs text-orange-500 mt-2">
                        Đang tải ảnh...
                    </p>
                )}

                <h3 className="mt-3 text-lg font-semibold">
                    {profile?.full_name || '---'}
                </h3>

                <p className="text-sm text-gray-500 break-all">
                    {profile?.email || ''}
                </p>
            </div>

            {/* MENU */}
            <nav className="flex flex-col text-gray-700 font-medium">
                {/* PROFILE */}
                <button
                    type="button"
                    onClick={() => setActive('profile')}
                    className={`
                        flex items-center gap-3
                        p-3 rounded-xl mb-2 transition
                        ${
                            active === 'profile'
                                ? 'bg-orange-500 text-white shadow'
                                : 'hover:bg-orange-100'
                        }
                    `}
                >
                    <User className="w-5 h-5" />
                    Thông tin cá nhân
                </button>

                {/* CHANGE EMAIL */}
                <button
                    type="button"
                    onClick={() => setActive('email')}
                    className={`
                        flex items-center gap-3
                        p-3 rounded-xl mb-2 transition
                        ${
                            active === 'email'
                                ? 'bg-orange-500 text-white shadow'
                                : 'hover:bg-orange-100'
                        }
                    `}
                >
                    <Mail className="w-5 h-5" />
                    Đổi email
                </button>

                {/* PASSWORD */}
                <button
                    type="button"
                    onClick={() => setActive('password')}
                    className={`
                        flex items-center gap-3
                        p-3 rounded-xl mb-2 transition
                        ${
                            active === 'password'
                                ? 'bg-orange-500 text-white shadow'
                                : 'hover:bg-orange-100'
                        }
                    `}
                >
                    <Lock className="w-5 h-5" />
                    Đổi mật khẩu
                </button>

                {/* FEEDBACK */}
                <button
                    type="button"
                    onClick={() => setActive('help')}
                    className={`
                        flex items-center gap-3
                        p-3 rounded-xl mb-2 transition
                        ${
                            active === 'help'
                                ? 'bg-orange-500 text-white shadow'
                                : 'hover:bg-orange-100'
                        }
                    `}
                >
                    <HelpCircle className="w-5 h-5" />
                    Trợ giúp
                </button>

                {/* SETTINGS */}
                <button
                    type="button"
                    onClick={() => setActive('settings')}
                    className={`
                        flex items-center gap-3
                        p-3 rounded-xl transition
                        ${
                            active === 'settings'
                                ? 'bg-orange-500 text-white shadow'
                                : 'hover:bg-orange-100'
                        }
                    `}
                >
                    <Settings className="w-5 h-5" />
                    Cài đặt
                </button>
            </nav>
        </aside>
    );
}