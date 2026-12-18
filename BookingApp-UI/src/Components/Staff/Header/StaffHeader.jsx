import { useContext } from 'react';
import { LayoutDashboard } from 'lucide-react';

import avatarDefault from '../../../assets/default-avatar.jpg';
import { UserContext } from '../../../Context/UserContext';

export default function StaffHeader() {
    const { user } = useContext(UserContext);

    // Lấy thông tin người dùng từ localStorage
    let storedUser = null;

    try {
        storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        storedUser = null;
    }

    // Lấy họ tên nhân viên
    const fullName =
        user?.full_name || user?.fullName || storedUser?.full_name || storedUser?.fullName || 'Nhân viên KingTech';

    // Lấy ảnh đại diện
    const avatarBase64 = user?.avatarBase64 || storedUser?.avatarBase64;

    // Chuyển Base64 thành đường dẫn ảnh
    const avatarSrc = avatarBase64
        ? avatarBase64.startsWith('data:')
            ? avatarBase64
            : `data:image/jpeg;base64,${avatarBase64}`
        : avatarDefault;

    return (
        <header className="sticky top-0 z-40 w-full min-w-0 shrink-0 border-b border-slate-200 bg-white">
            <div className="flex h-[73px] items-center justify-between gap-4 px-4 sm:px-6">
                {/* LEFT SIDE */}
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    {/* HEADER ICON */}
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <LayoutDashboard size={24} />
                    </div>

                    {/* HEADER TITLE */}
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold tracking-tight text-slate-900">KingTech Staff</h2>

                        <p className="mt-0.5 hidden truncate text-xs text-slate-500 sm:block">
                            Hệ thống quản lý vận hành
                        </p>
                    </div>
                </div>

                {/* RIGHT SIDE */}
                <div className="flex shrink-0 items-center gap-4 sm:gap-5">
                    {/* SESSION STATUS */}
                    <div className="hidden items-center gap-2 lg:flex">
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-50" />

                            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
                        </span>

                        <span className="whitespace-nowrap text-xs font-medium text-slate-500">Phiên nhân viên</span>
                    </div>

                    {/* DIVIDER */}
                    <div className="hidden h-9 w-px bg-slate-200 lg:block" />

                    {/* STAFF PROFILE */}
                    <div className="flex items-center gap-3">
                        {/* STAFF INFORMATION */}
                        <div className="hidden max-w-[200px] text-right sm:block">
                            <p title={fullName} className="truncate text-sm font-semibold text-slate-800">
                                {fullName}
                            </p>

                            <p className="mt-0.5 text-xs text-slate-500">Nhân viên</p>
                        </div>

                        {/* STAFF AVATAR */}
                        <div className="relative shrink-0">
                            <img
                                src={avatarSrc}
                                alt="Ảnh đại diện nhân viên"
                                className="h-11 w-11 rounded-xl border border-orange-100 bg-orange-50 object-cover ring-2 ring-orange-50"
                                onError={(e) => {
                                    if (e.currentTarget.getAttribute('src') !== avatarDefault) {
                                        e.currentTarget.src = avatarDefault;
                                    }
                                }}
                            />

                            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                        </div>
                    </div>
                </div>
            </div>

            {/* BOTTOM ACCENT */}
            <div className="h-[2px] w-full bg-gradient-to-r from-orange-500 via-orange-300 to-orange-50" />
        </header>
    );
}
