import { useContext } from 'react';

import StaffCustomers from '../../../Components/Staff/StaffCustomers/StaffCustomer';
import StaffTechnicians from '../../../Components/Staff/StaffTechnicians/StaffTechnicians';
import ManageFeedback from '../../../Components/Admin/ManageFeedback/ManageFeedback';
import NotificationManager from '../../../Components/Staff/NotificationManager/NotificationManager';
import AiAdminPage from '../../../Components/Admin/AiAdmin/AiAdminPage';
import StaffProfile from '../../../Components/Staff/StaffProfile/StaffProfile';
import StaffLocations from '../../../Components/Staff/StaffLocations/StaffLocation';
import StaffPromotion from '../../../Components/Staff/StaffPromotions/StaffPromotion';
import StaffVouchers from '../../../Components/Staff/StaffVouchers/StaffVoucher';

import { UserContext } from '../../../Context/UserContext';

import {
    LayoutDashboard,
    Users,
    Wrench,
    MessageSquareText,
    Bell,
    BrainCircuit,
    ArrowRight,
    ArrowUpRight,
    ShieldCheck,
    UserRoundCog,
    Headphones,
    CalendarDays,
    Layers,
    ClipboardCheck,
    MapPin,
    Gift,
    TicketPercent,
} from 'lucide-react';

/*  FEATURES  */

const features = [
    {
        key: 'users-customer',
        title: 'Khách hàng',
        description: 'Tra cứu thông tin và hỗ trợ khách hàng trong quá trình sử dụng dịch vụ.',
        icon: Users,
        color: 'bg-blue-50 text-blue-600',
    },
    {
        key: 'users-technician',
        title: 'Kỹ thuật viên',
        description: 'Theo dõi thông tin, hồ sơ và hoạt động của đội ngũ kỹ thuật viên.',
        icon: Wrench,
        color: 'bg-emerald-50 text-emerald-600',
    },
    {
        key: 'manage-feedback',
        title: 'Phản hồi khách hàng',
        description: 'Tiếp nhận, theo dõi và xử lý các phản hồi từ khách hàng.',
        icon: MessageSquareText,
        color: 'bg-purple-50 text-purple-600',
    },
    {
        key: 'manage-notification',
        title: 'Thông báo',
        description: 'Quản lý và gửi thông báo đến người dùng trên hệ thống.',
        icon: Bell,
        color: 'bg-amber-50 text-amber-600',
    },
    {
        key: 'manage-location',
        title: 'Quản lý vị trí',
        description: 'Quản lý tỉnh thành, quận huyện và khu vực cung cấp dịch vụ.',
        icon: MapPin,
        color: 'bg-rose-50 text-rose-600',
    },
    {
        key: 'manage-promotions',
        title: 'Quản lý khuyến mãi',
        description: 'Tạo, cập nhật và theo dõi các chương trình khuyến mãi theo dịch vụ.',
        icon: Gift,
        color: 'bg-indigo-50 text-indigo-600',
    },
    {
        key: 'manage-vouchers',
        title: 'Quản lý voucher',
        description: 'Quản lý mã giảm giá, lượt sử dụng và phân phối voucher đến khách hàng.',
        icon: TicketPercent,
        color: 'bg-pink-50 text-pink-600',
    },
    {
        key: 'ai-examples',
        title: 'Hỗ trợ AI',
        description: 'Kiểm duyệt dữ liệu và hỗ trợ quản lý hệ thống AI ChatBot.',
        icon: BrainCircuit,
        color: 'bg-cyan-50 text-cyan-600',
    },
    {
        key: 'staff-profile',
        title: 'Thông tin cá nhân',
        description: 'Xem và quản lý thông tin hồ sơ cá nhân của nhân viên.',
        icon: UserRoundCog,
        color: 'bg-orange-50 text-orange-600',
    },
];

/*  DASHBOARD  */

function StaffDashboard({ setActive }) {
    const { user } = useContext(UserContext);

    let storedUser = null;

    try {
        storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
        storedUser = null;
    }

    const fullName =
        user?.full_name || user?.fullName || storedUser?.full_name || storedUser?.fullName || 'Nhân viên KingTech';

    const currentDate = new Intl.DateTimeFormat('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(new Date());

    return (
        <div className="min-h-full w-full min-w-0 space-y-6 bg-slate-50 p-4 sm:p-6">
            {/*  PAGE HEADER  */}

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <LayoutDashboard size={26} />
                    </div>

                    <div className="min-w-0">
                        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                            KingTech / Nhân viên
                        </p>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Trang tổng quan</h1>

                        <p className="mt-1 text-sm text-slate-500">Không gian quản lý và vận hành dịch vụ.</p>
                    </div>
                </div>

                {/* CURRENT DATE */}

                <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <CalendarDays size={18} className="text-orange-500" />

                    <span className="text-sm font-medium capitalize text-slate-600">{currentDate}</span>
                </div>
            </div>

            {/*  WELCOME BANNER  */}

            <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-orange-700 p-6 text-white shadow-sm sm:p-8 lg:p-10">
                {/* BACKGROUND DECORATION */}

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-white/15"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full border border-white/15"
                />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-white/5"
                />

                <div className="relative z-10 flex items-center justify-between gap-8">
                    {/* BANNER CONTENT */}

                    <div className="min-w-0 flex-1">
                        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2">
                            <span className="h-2 w-2 rounded-full bg-orange-200" />

                            <span className="text-[10px] font-semibold uppercase tracking-widest text-orange-50 sm:text-xs">
                                KingTech Staff Workspace
                            </span>
                        </div>

                        <h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                            Chào mừng bạn trở lại!
                        </h2>

                        <p className="mt-2 break-words text-xl font-semibold text-orange-100 sm:text-2xl">{fullName}</p>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-orange-50">
                            Quản lý hoạt động dịch vụ, hỗ trợ khách hàng và xử lý công việc hằng ngày một cách thuận
                            tiện trên hệ thống KingTech.
                        </p>

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2.5">
                                <ShieldCheck size={17} />

                                <span className="text-xs font-medium">Không gian nhân viên</span>
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2.5">
                                <Layers size={17} />

                                <span className="text-xs font-medium">{features.length} chức năng quản lý</span>
                            </div>
                        </div>
                    </div>

                    {/* BANNER ILLUSTRATION */}

                    <div
                        aria-hidden="true"
                        className="relative hidden h-48 w-48 shrink-0 items-center justify-center lg:flex xl:h-56 xl:w-56"
                    >
                        <div className="absolute inset-0 rounded-full border border-white/10 bg-white/5" />

                        <div className="absolute inset-5 rounded-full border border-white/15 bg-white/5" />

                        <div className="relative flex h-32 w-32 -rotate-6 items-center justify-center rounded-3xl border border-white/25 bg-white/15 shadow-xl">
                            <ClipboardCheck size={68} strokeWidth={1.5} className="text-white" />
                        </div>

                        <div className="absolute bottom-4 right-2 flex h-14 w-14 rotate-6 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-lg">
                            <ShieldCheck size={29} />
                        </div>

                        <div className="absolute left-1 top-4 flex h-11 w-11 -rotate-12 items-center justify-center rounded-xl border border-white/20 bg-white/20">
                            <Wrench size={22} />
                        </div>
                    </div>
                </div>
            </section>

            {/*  FEATURES HEADER  */}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <Layers size={22} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold tracking-tight text-slate-900">Chức năng quản lý</h2>

                        <p className="mt-1 text-sm text-slate-500">Truy cập nhanh các công cụ làm việc.</p>
                    </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-500">
                    {features.length} chức năng
                </div>
            </div>

            {/*  FEATURES GRID  */}

            <div
                className="grid w-full min-w-0 gap-5"
                style={{
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                }}
            >
                {features.map((item) => (
                    <FeatureCard key={item.key} item={item} onClick={() => setActive(item.key)} />
                ))}
            </div>

            {/*  SUPPORT SECTION  */}

            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <Headphones size={25} />
                    </div>

                    <div className="min-w-0">
                        <h3 className="font-bold text-slate-800">Hỗ trợ vận hành</h3>

                        <p className="mt-1 text-sm leading-relaxed text-slate-500">
                            Liên hệ quản trị viên nếu gặp vấn đề trong quá trình làm việc trên hệ thống KingTech.
                        </p>
                    </div>
                </div>

                <div className="hidden items-center gap-2 rounded-lg bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500 lg:flex">
                    <ShieldCheck size={17} className="text-orange-500" />
                    KingTech Staff Portal
                </div>
            </section>

            {/*  FOOTER  */}

            <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 py-4">
                <p className="text-xs text-slate-400">© {new Date().getFullYear()} KingTech. All rights reserved.</p>

                <p className="text-xs font-medium text-slate-400">Staff Management System</p>
            </footer>
        </div>
    );
}

/*  FEATURE CARD  */

function FeatureCard({ item, onClick }) {
    const Icon = item.icon;

    return (
        <button
            type="button"
            onClick={onClick}
            className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg hover:shadow-orange-500/5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/15 sm:p-6"
        >
            {/* TOP ACCENT */}

            <div className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gradient-to-r from-orange-500 to-orange-300 transition-transform duration-300 group-hover:scale-x-100" />

            {/* CARD HEADER */}

            <div className="flex w-full items-center justify-between gap-3">
                <div
                    className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${item.color} `}
                >
                    <Icon size={26} strokeWidth={1.8} />
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-400 transition-colors group-hover:bg-orange-50 group-hover:text-orange-500">
                    <ArrowUpRight size={19} />
                </div>
            </div>

            {/* CARD CONTENT */}

            <div className="mt-5 flex-1">
                <h3 className="break-words text-base font-bold tracking-tight text-slate-800 transition-colors group-hover:text-orange-600">
                    {item.title}
                </h3>

                <p className="mt-2 break-words text-sm leading-6 text-slate-500">{item.description}</p>
            </div>

            {/* CARD FOOTER */}

            <div className="mt-5 flex w-full items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-orange-500">Truy cập chức năng</span>

                <ArrowRight
                    size={17}
                    className="shrink-0 text-orange-500 transition-transform duration-200 group-hover:translate-x-1"
                />
            </div>
        </button>
    );
}

/*  STAFF HOME  */

export default function StaffHome({ active, setActive }) {
    switch (active) {
        case 'dashboard':
            return <StaffDashboard setActive={setActive} />;

        case 'users-customer':
            return <StaffCustomers />;

        case 'users-technician':
            return <StaffTechnicians />;

        case 'manage-feedback':
            return <ManageFeedback />;

        case 'manage-notification':
            return <NotificationManager />;

        case 'staff-profile':
            return <StaffProfile />;

        case 'manage-location':
            return <StaffLocations />;

        case 'manage-promotions':
            return <StaffPromotion />;

        case 'manage-vouchers':
            return <StaffVouchers />;

        case 'ai-examples':
            return <AiAdminPage key="examples" initialTab="examples" />;

        default:
            return <StaffDashboard setActive={setActive} />;
    }
}
