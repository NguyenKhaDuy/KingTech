import { useEffect, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import avatarDefault from '../../../assets/default-avatar.jpg';
import apiClient from '../../../utils/apiClient';

export default function TechnicianHeader() {
    const { user, setUser } = useContext(UserContext);

    /* FETCH USER */
    useEffect(() => {
        const controller = new AbortController();

        const fetchUser = async () => {
            try {
                const res = await apiClient.get('/me/', {
                    signal: controller.signal,
                });

                if (controller.signal.aborted) return;

                const userData = res.data;

                if (
                    userData &&
                    typeof userData === 'object' &&
                    userData.id_user
                ) {
                    setUser(userData);

                    localStorage.setItem(
                        'user',
                        JSON.stringify(userData),
                    );
                } else {
                    setUser(null);
                    localStorage.removeItem('user');
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi tải thông tin người dùng:',
                    error.response?.data?.message ||
                        error.message,
                );
            }
        };

        fetchUser();

        return () => controller.abort();
    }, [setUser]);

    /* AVATAR */
    const getAvatarSrc = () => {
        const avatar = user?.avatarBase64;

        if (!avatar) return avatarDefault;

        if (avatar.startsWith('data:image/')) {
            return avatar;
        }

        if (avatar.startsWith('iVBOR')) {
            return `data:image/png;base64,${avatar}`;
        }

        return `data:image/jpeg;base64,${avatar}`;
    };

    return (
        <header className="bg-white shadow-sm border-b px-6 py-3 flex justify-between items-center">
            <h2 className="text-lg font-semibold">
                Chào mừng {user?.full_name || ''}
            </h2>

            <div className="flex items-center gap-4 relative">
                {/* AVATAR */}
                <div className="relative group">
                    <img
                        src={getAvatarSrc()}
                        alt="Ảnh đại diện"
                        onError={(e) => {
                            if (
                                e.currentTarget.getAttribute('src') !==
                                avatarDefault
                            ) {
                                e.currentTarget.src = avatarDefault;
                            }
                        }}
                        className="
                            w-10 h-10 rounded-full
                            border-2 border-orange-500
                            cursor-pointer object-cover
                        "
                    />
                </div>
            </div>
        </header>
    );
}