import {
    PanelLeftClose,
    PanelLeftOpen,
    ClipboardList,
    Users,
    ChevronDown,
    User,
    Wrench,
    MapPin,
    Bell,
    KeyRound,
    Shield,
    ListChecks,
    Layers,
    FileWarning,
    BadgeInfo,
    Grid2X2,
    LogOut,
    CreditCard,
    BrainCircuit,
    TicketPercent,
    Gift,
    UserRoundCog,
    Wallet,
} from 'lucide-react';

import logo from '../../../assets/logo.png';

import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext';

import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';

import apiClient from '../../../utils/apiClient';

// DANH SÁCH MENU
const menu = [
    {
        key: 'dashboard',
        label: 'Dashboard',
        icon: ClipboardList,
    },
    {
        key: 'manage-ai',
        label: 'Quản lý AI',
        icon: BrainCircuit,
    },
    {
        key: 'users',
        label: 'Người dùng',
        icon: Users,
        submenu: [
            {
                key: 'users-customer',
                label: 'Khách hàng',
                icon: User,
            },
            {
                key: 'users-technician',
                label: 'Thợ',
                icon: Wrench,
            },
            {
                key: 'users-staff',
                label: 'Nhân viên',
                icon: UserRoundCog,
            },
        ],
    },
    {
        key: 'manage-level',
        label: 'Quản lí Level',
        icon: Layers,
    },
    {
        key: 'manage-feedback',
        label: 'Quản lí Feedback',
        icon: BadgeInfo,
    },
    {
        key: 'manage-requests',
        label: 'Quản lí Yêu cầu',
        icon: FileWarning,
    },
    {
        key: 'manage-location',
        label: 'Quản lí Vị trí',
        icon: MapPin,
    },
    {
        key: 'manage-notification',
        label: 'Quản lí Thông báo',
        icon: Bell,
    },
    {
        key: 'manage-notification-type',
        label: 'Loại Thông báo',
        icon: Bell,
    },
    {
        key: 'manage-otp',
        label: 'Quản lí OTP',
        icon: KeyRound,
    },
    {
        key: 'manage-payment-method',
        label: 'PT Thanh toán',
        icon: CreditCard,
    },
    {
        key: 'manage-debt',
        label: 'Quản lý công nợ',
        icon: Wallet,
    },
    {
        key: 'manage-voucher',
        label: 'Quản lí Voucher',
        icon: TicketPercent,
    },
    {
        key: 'manage-promotion',
        label: 'Quản lí khuyến mãi',
        icon: Gift,
    },
    {
        key: 'manage-role',
        label: 'Quản lí Role',
        icon: Shield,
    },
    {
        key: 'manage-service',
        label: 'Quản lí dịch vụ',
        icon: Grid2X2,
    },
    {
        key: 'manage-skill',
        label: 'Quản lí kĩ năng',
        icon: Wrench,
    },
    {
        key: 'manage-status',
        label: 'Quản lí trạng thái',
        icon: ListChecks,
    },
];

// ADMIN SIDEBAR
export default function AdminSidebar({ active, setActive, open, setOpen }) {
    const navigate = useNavigate();

    const { setUser } = useContext(UserContext);
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);

    const [openSubmenus, setOpenSubmenus] = useState({});

    // TỰ ĐỘNG MỞ MENU CHA
    useEffect(() => {
        const parent = menu.find((item) => item.submenu?.some((sub) => sub.key === active));

        if (parent) {
            setOpenSubmenus((prev) => ({
                ...prev,
                [parent.key]: true,
            }));
        }
    }, [active]);

    // ĐÓNG / MỞ SUBMENU
    const toggleSubmenu = (key) => {
        if (!open) {
            setOpen(true);
        }

        setOpenSubmenus((prev) => ({
            ...prev,
            [key]: !open || !prev[key],
        }));
    };

    // CHỌN MENU
    const handleSelect = (key) => {
        setActive(key);
    };

    // ĐĂNG XUẤT
    const handleLogout = async () => {
        if (loading) return;

        try {
            setLoading(true);

            // Gọi API đăng xuất
            // Backend thu hồi Refresh Token
            // và xóa Access Token, Refresh Token Cookie
            const response = await apiClient.post('/logout/');

            // Xóa thông tin người dùng
            localStorage.removeItem('user');

            // Xóa trạng thái menu Admin
            localStorage.removeItem('adminActiveMenu');

            // Xóa Access Token nếu vẫn còn
            document.cookie = 'token=; Max-Age=0; path=/;';

            // Cập nhật UserContext
            setUser(null);

            // Thông báo thành công
            showToast('Đăng xuất thành công!', 'success');

            // Chuyển về trang đăng nhập
            navigate('/login', {
                replace: true,
            });
        } catch (error) {
            console.error('[LOGOUT ERROR]', error.response?.data || error.message);

            showToast(error.response?.data?.message || 'Đăng xuất thất bại!', 'error');
        } finally {
            setLoading(false);
        }
    };

    // GIAO DIỆN
    return (
        <aside
            className={`${open ? 'w-64' : 'w-20'} fixed inset-y-0 left-0 z-40 flex h-screen flex-col border-r border-slate-200 bg-white shadow-sm transition-all duration-300`}
        >
            <div
                className={`relative flex h-[73px] shrink-0 items-center border-b border-slate-200 ${open ? 'gap-3 px-4' : 'justify-center'}`}
            >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50">
                    <img src={logo} alt="KingTech" className="h-9 w-9 object-contain" />
                </div>
                {open && (
                    <div className="min-w-0">
                        <h1 className="text-xl font-bold tracking-tight text-slate-800">
                            King<span className="text-orange-500">Tech</span>
                        </h1>
                        <p className="text-xs font-medium text-slate-400">Hệ thống quản trị</p>
                    </div>
                )}
                <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-orange-500 via-orange-300 to-transparent" />
            </div>

            <nav aria-label="Menu quản trị" className="custom-scroll min-h-0 flex-1 overflow-y-auto px-3 py-4">
                {open && (
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Menu quản trị
                    </p>
                )}
                {menu.map((item) => {
                    const Icon = item.icon;
                    const hasSubmenu = Boolean(item.submenu);
                    const isActive = active === item.key || item.submenu?.some((sub) => sub.key === active);
                    const isExpanded = Boolean(openSubmenus[item.key]);
                    return (
                        <div key={item.key} className="mb-1">
                            <button
                                type="button"
                                title={!open ? item.label : undefined}
                                aria-label={item.label}
                                aria-expanded={hasSubmenu ? open && isExpanded : undefined}
                                aria-current={!hasSubmenu && isActive ? 'page' : undefined}
                                onClick={() => (hasSubmenu ? toggleSubmenu(item.key) : handleSelect(item.key))}
                                className={`relative flex min-h-[44px] w-full items-center rounded-xl text-left text-sm transition-colors ${open ? 'gap-3 px-3' : 'justify-center'} ${isActive ? 'bg-orange-50 font-semibold text-orange-600' : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-orange-500'}`}
                            >
                                {isActive && (
                                    <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-orange-500" />
                                )}
                                <Icon size={20} strokeWidth={1.8} className="shrink-0" />
                                {open && <span className="min-w-0 flex-1 truncate">{item.label}</span>}
                                {open && hasSubmenu && (
                                    <ChevronDown
                                        size={16}
                                        className={`shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                                    />
                                )}
                            </button>
                            {open && hasSubmenu && isExpanded && (
                                <div className="ml-5 mt-1 space-y-1 border-l border-orange-100 pl-3">
                                    {item.submenu.map((sub) => {
                                        const SubIcon = sub.icon;
                                        const selected = active === sub.key;
                                        return (
                                            <button
                                                key={sub.key}
                                                type="button"
                                                onClick={() => handleSelect(sub.key)}
                                                aria-current={selected ? 'page' : undefined}
                                                className={`flex min-h-[38px] w-full items-center gap-2 rounded-lg px-3 text-left text-sm transition-colors ${selected ? 'bg-orange-50 font-semibold text-orange-600' : 'text-slate-500 hover:bg-slate-50 hover:text-orange-500'}`}
                                            >
                                                <SubIcon size={17} strokeWidth={1.8} className="shrink-0" />
                                                <span className="truncate">{sub.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>

            <div className="shrink-0 space-y-2 border-t border-slate-100 bg-white p-3">
                <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    title="Đăng xuất"
                    className={`flex h-11 w-full items-center rounded-xl text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 ${open ? 'gap-3 px-3' : 'justify-center'}`}
                >
                    <LogOut size={20} strokeWidth={1.8} className="shrink-0" />
                    {open && <span>{loading ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>}
                </button>
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    title={open ? 'Thu gọn menu' : 'Mở rộng menu'}
                    aria-label={open ? 'Thu gọn menu' : 'Mở rộng menu'}
                    className={`flex h-10 w-full items-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-500 transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 ${open ? 'gap-3 px-3' : 'justify-center'}`}
                >
                    {open ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
                    {open && <span>Thu gọn menu</span>}
                </button>
            </div>
            <LoadingOverlay show={loading} />
        </aside>
    );
}
