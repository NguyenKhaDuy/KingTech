import { useState, useContext, useRef } from 'react';

import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ShieldCheck, UserRound, ShieldAlert } from 'lucide-react';

import { Link, useNavigate } from 'react-router-dom';

import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext';

import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';

import apiClient from '../../../utils/apiClient';
import { API_URL_GG } from '../../../utils/api.js';

let stompClient = null;

const LOGIN_TABS = [
    {
        value: 'CUSTOMER',
        label: 'Khách hàng',
        icon: UserRound,
    },
    {
        value: 'ADMIN',
        label: 'Quản trị & Nhân viên',
        icon: ShieldCheck,
    },
];

const INPUT_CLASS = `
    h-[52px] w-full rounded-xl
    border border-slate-200 bg-slate-50/70
    pl-12 pr-4 text-sm text-slate-800
    outline-none transition-all duration-200
    placeholder:text-slate-400
    hover:border-slate-300
    focus:border-orange-500 focus:bg-white
    focus:ring-4 focus:ring-orange-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;

export default function LoginForm() {
    const [activeTab, setActiveTab] = useState('CUSTOMER');

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const submittingRef = useRef(false);

    const { showToast } = useToast();
    const navigate = useNavigate();
    const { setUser } = useContext(UserContext);

    const [form, setForm] = useState({
        email: '',
        password: '',
    });

    const isAdminTab = activeTab === 'ADMIN';

    // CHUYỂN TAB ĐĂNG NHẬP
    const handleChangeTab = (tab) => {
        if (loading || submittingRef.current || tab === activeTab) {
            return;
        }

        setActiveTab(tab);
        setShowPassword(false);

        setForm({
            email: '',
            password: '',
        });
    };

    // THAY ĐỔI INPUT
    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    // XỬ LÝ ĐĂNG NHẬP
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || submittingRef.current) return;

        submittingRef.current = true;

        try {
            setLoading(true);

            const res = await apiClient.post('/login/', form);

            const roles = res.data.roles || [];

            const isAdmin = roles.includes('ADMIN');
            const isStaff = roles.includes('STAFF');
            const isTechnician = roles.includes('TECHNICIAN');
            const isCustomer = roles.includes('CUSTOMER');

            let redirectPath;

            // TAB ADMIN VÀ STAFF
            if (isAdminTab) {
                if (isAdmin) {
                    redirectPath = '/admin/home';
                } else if (isStaff) {
                    redirectPath = '/staff/home';
                }
            }

            // TAB KHÁCH HÀNG
            else {
                if (!isAdmin && !isStaff) {
                    if (isTechnician) {
                        redirectPath = '/technician/home';
                    } else if (isCustomer) {
                        redirectPath = '/';
                    }
                }
            }

            // TÀI KHOẢN KHÔNG PHÙ HỢP VỚI TAB
            if (!redirectPath) {
                // Hủy phiên vừa được tạo bởi API đăng nhập.
                try {
                    await apiClient.post('/logout/');
                } catch (logoutError) {
                    console.error('LOGOUT ERROR:', logoutError);
                }

                localStorage.removeItem('user');
                setUser(null);

                if (isAdminTab) {
                    showToast('Tài khoản này không có quyền truy cập khu vực quản trị.', 'error');
                } else if (isAdmin || isStaff) {
                    showToast('Vui lòng đăng nhập tại tab Quản trị & Nhân viên.', 'warning');
                } else {
                    showToast('Tài khoản chưa được cấp quyền truy cập.', 'error');
                }

                return;
            }

            const userData = {
                ...res.data,
            };

            // Refresh Token chỉ lưu trong HttpOnly Cookie
            delete userData.refreshToken;
            delete userData.resfreshToken;

            localStorage.setItem('user', JSON.stringify(userData));

            setUser(userData);

            showToast('Đăng nhập thành công', 'success');

            navigate(redirectPath, {
                replace: true,
            });
        } catch (error) {
            showToast(error.response?.data?.message || 'Sai email hoặc mật khẩu', 'error');
        } finally {
            setLoading(false);
            submittingRef.current = false;
        }
    };

    // GOOGLE LOGIN CHỈ HIỂN THỊ Ở TAB KHÁCH HÀNG
    const handleGoogleLogin = () => {
        if (isAdminTab || loading || submittingRef.current) {
            return;
        }

        window.location.href = `${API_URL_GG}/oauth2/authorization/google`;
    };

    return (
        <div className="w-full">
            <div className="mb-6 grid grid-cols-2 gap-1.5 rounded-xl border border-slate-100 bg-slate-100 p-1.5">
                {LOGIN_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.value;

                    return (
                        <button
                            key={tab.value}
                            type="button"
                            disabled={loading}
                            aria-pressed={isActive}
                            onClick={() => handleChangeTab(tab.value)}
                            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-lg px-2 py-3 text-xs font-semibold transition-all duration-200 disabled:cursor-not-allowed sm:text-sm ${
                                isActive
                                    ? 'bg-white text-orange-600 shadow-sm ring-1 ring-slate-200/60'
                                    : 'text-slate-500 hover:bg-white/50 hover:text-slate-700'
                            } `}
                        >
                            <Icon size={18} className="shrink-0" />

                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>
            {isAdminTab && (
                <div className="mb-6 flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                        <ShieldAlert size={19} />
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-orange-900">Khu vực quản trị</h3>

                        <p className="mt-1 text-xs leading-relaxed text-orange-700">
                            Dành riêng cho quản trị viên và nhân viên được cấp tài khoản bởi hệ thống KingTech.
                        </p>
                    </div>
                </div>
            )}
            <form className="w-full space-y-5" onSubmit={handleSubmit}>
                {/* EMAIL */}
                <div className="space-y-2">
                    <label htmlFor="login-email" className="block text-sm font-semibold text-slate-700">
                        Địa chỉ email
                    </label>

                    <div className="group relative">
                        <Mail
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500"
                        />

                        <input
                            id="login-email"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder={isAdminTab ? 'Nhập email quản trị hoặc nhân viên' : 'example@gmail.com'}
                            autoComplete="email"
                            disabled={loading}
                            required
                            className={INPUT_CLASS}
                        />
                    </div>
                </div>

                {/* PASSWORD */}
                <div className="space-y-2">
                    <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700">
                        Mật khẩu
                    </label>

                    <div className="group relative">
                        <Lock
                            size={19}
                            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500"
                        />

                        <input
                            id="login-password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Nhập mật khẩu của bạn"
                            autoComplete="current-password"
                            disabled={loading}
                            required
                            className={`${INPUT_CLASS} !pr-14`}
                        />

                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                            className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                        >
                            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                        </button>
                    </div>
                </div>

                {/* FORGOT PASSWORD */}
                <div className="flex justify-end">
                    <Link
                        to="/forgot-password"
                        className="text-sm font-semibold text-orange-500 transition-colors hover:text-orange-700 hover:underline"
                    >
                        Quên mật khẩu?
                    </Link>
                </div>

                {/* LOGIN BUTTON */}
                <button
                    type="submit"
                    disabled={loading}
                    className="group flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-orange-500 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(249,115,22,0.22)] transition-all duration-200 hover:bg-orange-600 hover:shadow-[0_8px_20px_rgba(249,115,22,0.3)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        <>
                            <Loader2 size={19} className="animate-spin" />
                            Đang đăng nhập...
                        </>
                    ) : (
                        <>
                            {isAdminTab ? 'Đăng nhập hệ thống' : 'Đăng nhập'}

                            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                        </>
                    )}
                </button>
                {!isAdminTab && (
                    <>
                        {/* DIVIDER */}
                        <div className="flex items-center gap-4 py-1">
                            <div className="h-px flex-1 bg-slate-200" />

                            <span className="whitespace-nowrap text-xs font-medium text-slate-400">
                                Hoặc tiếp tục với
                            </span>

                            <div className="h-px flex-1 bg-slate-200" />
                        </div>

                        {/* GOOGLE LOGIN */}
                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleGoogleLogin}
                            className="flex h-[52px] w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <img
                                src="https://developers.google.com/identity/images/g-logo.png"
                                alt="Google"
                                className="h-5 w-5 object-contain"
                            />
                            Đăng nhập bằng Google
                        </button>

                        {/* REGISTER */}
                        <div className="pt-2 text-center">
                            <p className="text-sm text-slate-500">
                                Chưa có tài khoản?{' '}
                                <Link
                                    to="/register"
                                    className="font-semibold text-orange-500 transition-colors hover:text-orange-700 hover:underline"
                                >
                                    Đăng ký ngay
                                </Link>
                            </p>
                        </div>
                    </>
                )}
                {isAdminTab && (
                    <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
                        <p className="text-xs leading-relaxed text-slate-500">
                            Nếu gặp vấn đề khi đăng nhập, vui lòng liên hệ quản trị viên hệ thống để được hỗ trợ.
                        </p>
                    </div>
                )}

                {/* FOOTER */}
                <div className="flex items-center justify-center gap-2 border-t border-slate-100 pt-5">
                    <ShieldCheck size={16} className="text-slate-400" />

                    <span className="text-xs text-slate-400">
                        {isAdminTab ? 'Hệ thống quản trị KingTech' : 'Hệ thống đăng nhập KingTech'}
                    </span>
                </div>

                <LoadingOverlay show={loading} />
            </form>
        </div>
    );
}

export { stompClient };
