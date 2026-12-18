import {
    useState,
    useEffect,
    useCallback,
    useContext,
} from 'react';
import { useNavigate } from 'react-router-dom';

import { ProfileSidebar } from '../../../Components/Client/SidebarProfile/SidebarProfile';
import { ProfileMobileTabs } from '../../../Components/Client/ProfileMobileTabs/ProfileMobileTabs';
import ProfileInfo from '../../../Components/Client/ProfileInfoCard/ProfileInfoCard';
import ProfilePassword from '../../../Components/Client/SecurityCard/SecurityCard';
import ProfileSettings from '../../../Components/Client/SettingCard/SettingCard';
import ProfileMobileHeader from '../../../Components/Client/ProfileMobileHeader/ProfileMobileHeader';
import ProfileEmail from '../../../Components/Client/ProfileEmail/ProfileEmail';
import ProfileFeedback from '../../../Components/Client/ProfileFeedback/ProfileFeedback';

import { UserContext } from '../../../Context/UserContext';
import apiClient from '../../../utils/apiClient';
import { Loader2 } from 'lucide-react';

export default function ProfilePage() {
    const navigate = useNavigate();
    const { user, initialized } = useContext(UserContext);

    const [active, setActive] = useState('profile');
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState('');

    const userId = user?.id_user;

    /* FETCH PROFILE */
    const fetchProfile = useCallback(
        async (signal) => {
            if (!userId) return;

            try {
                setErrorMessage('');

                const res = await apiClient.get(
                    `/customer/profile/id=${encodeURIComponent(userId)}`,
                    {
                        signal,
                    },
                );

                if (signal?.aborted) return;

                const profileData = res.data?.data;

                if (!profileData) {
                    setErrorMessage(
                        'Không tìm thấy thông tin tài khoản',
                    );
                    return;
                }

                setProfile(profileData);
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    signal?.aborted
                ) {
                    return;
                }

                console.error(
                    'Lỗi lấy thông tin tài khoản:',
                    error.response?.data || error,
                );

                setErrorMessage(
                    error.response?.data?.message ||
                        'Không thể tải thông tin tài khoản',
                );
            } finally {
                if (!signal?.aborted) {
                    setLoading(false);
                }
            }
        },
        [userId],
    );

    /* CHECK LOGIN AND FETCH PROFILE */
    useEffect(() => {
        // Chờ UserContext khởi tạo và khôi phục phiên đăng nhập
        if (!initialized) return;

        if (!userId) {
            setProfile(null);

            navigate('/login', {
                replace: true,
            });

            return;
        }

        const controller = new AbortController();

        setLoading(true);
        setProfile(null);

        fetchProfile(controller.signal);

        return () => controller.abort();
    }, [initialized, userId, navigate, fetchProfile]);

    /* RELOAD PROFILE */
    const handleReloadProfile = async () => {
        setLoading(true);
        await fetchProfile();
    };

    /* LOADING */
    if (!initialized || loading || !userId) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-3">
                <Loader2
                    size={36}
                    className="animate-spin text-orange-500"
                />

                <p className="text-sm text-gray-500">
                    Đang tải thông tin tài khoản...
                </p>
            </div>
        );
    }

    /* ERROR */
    if (!profile) {
        return (
            <div className="min-h-screen flex items-center justify-center px-4">
                <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-sm p-8 text-center">
                    <h2 className="text-lg font-semibold text-gray-800 mb-2">
                        Không thể tải thông tin tài khoản
                    </h2>

                    <p className="text-sm text-gray-500 mb-5">
                        {errorMessage ||
                            'Không tìm thấy thông tin người dùng'}
                    </p>

                    <button
                        type="button"
                        onClick={handleReloadProfile}
                        className="px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-medium transition"
                    >
                        Thử lại
                    </button>
                </div>
            </div>
        );
    }

    /* UI */
    return (
        <div className="container mx-auto px-4 pt-24 pb-10 flex gap-6">
            {/* SIDEBAR */}
            <ProfileSidebar
                active={active}
                setActive={setActive}
                profile={profile}
                onAvatarUpdated={() => fetchProfile()}
            />

            <div className="flex-1 min-w-0">
                {/* MOBILE HEADER */}
                <ProfileMobileHeader profile={profile} />

                {/* MOBILE TABS */}
                <ProfileMobileTabs
                    active={active}
                    setActive={setActive}
                />

                {/* ERROR MESSAGE */}
                {errorMessage && (
                    <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 flex items-center justify-between gap-3">
                        <p className="text-sm text-red-600">
                            {errorMessage}
                        </p>

                        <button
                            type="button"
                            onClick={() => fetchProfile()}
                            className="text-sm font-semibold text-red-600 hover:underline shrink-0"
                        >
                            Thử lại
                        </button>
                    </div>
                )}

                {/* PROFILE INFORMATION */}
                {active === 'profile' && (
                    <ProfileInfo
                        profile={profile}
                        onProfileUpdated={() => fetchProfile()}
                    />
                )}

                {/* EMAIL */}
                {active === 'email' && (
                    <ProfileEmail
                        profile={profile}
                        onEmailUpdated={() => fetchProfile()}
                    />
                )}

                {/* FEEDBACK */}
                {active === 'help' && (
                    <ProfileFeedback profile={profile} />
                )}

                {/* PASSWORD */}
                {active === 'password' && (
                    <ProfilePassword profile={profile} />
                )}

                {/* SETTINGS */}
                {active === 'settings' && (
                    <ProfileSettings />
                )}
            </div>
        </div>
    );
}