import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
    User,
    Mail,
    Phone,
    Lock,
    MapPin,
    Eye,
    EyeOff,
    ArrowRight,
    CalendarDays,
    ChevronDown,
    ShieldCheck,
    UserRoundPlus,
    AlertCircle,
    Loader2,
} from 'lucide-react';

import logo from '../../../assets/logo.png';

import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

const INPUT_CLASS = `
    h-[50px] w-full rounded-xl
    border border-slate-200 bg-slate-50/70
    text-sm text-slate-800
    outline-none transition-all duration-200
    placeholder:text-slate-400
    hover:border-slate-300
    focus:border-orange-500 focus:bg-white
    focus:ring-4 focus:ring-orange-500/10
    disabled:cursor-not-allowed
    disabled:opacity-60
`;

export default function RegisterForm({ onRegisterSuccess }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [form, setForm] = useState({
        full_name: '',
        email: '',
        phone_number: '',
        address: '',
        password: '',
        confirmPassword: '',
        dob: '',
        gender: 'MALE',
    });

    /* HANDLE CHANGE */
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError('');
    };

    /* VALIDATE FORM */
    const validateForm = () => {
        if (
            !form.full_name.trim() ||
            !form.email.trim() ||
            !form.phone_number.trim() ||
            !form.address.trim() ||
            !form.password ||
            !form.confirmPassword ||
            !form.dob
        ) {
            return 'Vui lòng nhập đầy đủ thông tin';
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            return 'Email không đúng định dạng';
        }

        if (form.password !== form.confirmPassword) {
            return 'Mật khẩu xác nhận không khớp';
        }

        return null;
    };

    /* REGISTER */
    const handleRegister = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError('');

        const validationError = validateForm();

        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
            full_name: form.full_name.trim(),
            email: form.email.trim(),
            phone_number: form.phone_number.trim(),
            address: form.address.trim(),
            password: form.password,
            dob: form.dob,
            gender: form.gender,
        };

        try {
            setLoading(true);

            await apiClient.post('/register/', payload);

            // Chuyển sang màn hình xác thực OTP
            onRegisterSuccess(payload.email);
        } catch (err) {
            const responseData = err.response?.data;

            const message = typeof responseData === 'string' ? responseData : responseData?.message;

            setError(message || 'Đăng ký thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full">
            <header className="mb-7">
                {/* BRAND */}
                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl bg-orange-50 p-2 text-orange-500">
                        <img src={logo} alt="KingTech" className="h-full w-full object-contain" />
                    </div>

                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-slate-900">
                            King
                            <span className="text-orange-500">Tech</span>
                        </h2>

                        <p className="text-xs text-slate-500">Home Service Platform</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-widest text-orange-500">
                        Đăng ký tài khoản khách hàng
                    </p>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Tạo tài khoản</h1>

                    <p className="text-sm leading-6 text-slate-500">
                        Điền thông tin bên dưới để bắt đầu trải nghiệm các dịch vụ của KingTech.
                    </p>
                </div>
            </header>

            <form onSubmit={handleRegister} noValidate className="space-y-6">
                <section>
                    <SectionHeader
                        icon={UserRoundPlus}
                        title="Thông tin cá nhân"
                        description="Thông tin cơ bản của khách hàng."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                        {/* FULL NAME */}
                        <Input
                            icon={User}
                            label="Họ và tên"
                            name="full_name"
                            placeholder="Nhập họ và tên"
                            value={form.full_name}
                            onChange={handleChange}
                            disabled={loading}
                            autoComplete="name"
                        />

                        {/* PHONE */}
                        <Input
                            icon={Phone}
                            label="Số điện thoại"
                            type="tel"
                            name="phone_number"
                            placeholder="Nhập số điện thoại"
                            value={form.phone_number}
                            onChange={handleChange}
                            disabled={loading}
                            autoComplete="tel"
                        />

                        {/* EMAIL */}
                        <div className="sm:col-span-2">
                            <Input
                                icon={Mail}
                                label="Địa chỉ email"
                                type="email"
                                name="email"
                                placeholder="example@gmail.com"
                                value={form.email}
                                onChange={handleChange}
                                disabled={loading}
                                autoComplete="email"
                            />
                        </div>

                        {/* ADDRESS */}
                        <div className="sm:col-span-2">
                            <Input
                                icon={MapPin}
                                label="Địa chỉ"
                                name="address"
                                placeholder="Nhập địa chỉ của bạn"
                                value={form.address}
                                onChange={handleChange}
                                disabled={loading}
                                autoComplete="street-address"
                            />
                        </div>

                        {/* DATE OF BIRTH */}
                        <div className="min-w-0 space-y-2">
                            <FieldLabel htmlFor="register-dob" label="Ngày sinh" />

                            <div className="group relative">
                                <CalendarDays
                                    size={18}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500"
                                />

                                <input
                                    id="register-dob"
                                    type="date"
                                    name="dob"
                                    value={form.dob}
                                    onChange={handleChange}
                                    disabled={loading}
                                    required
                                    autoComplete="bday"
                                    className={`${INPUT_CLASS} pl-11 pr-3`}
                                />
                            </div>
                        </div>

                        {/* GENDER */}
                        <div className="space-y-2">
                            <FieldLabel htmlFor="register-gender" label="Giới tính" />

                            <div className="group relative">
                                <User
                                    size={18}
                                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500"
                                />

                                <select
                                    id="register-gender"
                                    name="gender"
                                    value={form.gender}
                                    onChange={handleChange}
                                    disabled={loading}
                                    className={`${INPUT_CLASS} appearance-none pl-11 pr-10`}
                                >
                                    <option value="MALE">Nam</option>

                                    <option value="FEMALE">Nữ</option>
                                </select>

                                <ChevronDown
                                    size={17}
                                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="border-t border-slate-100 pt-6">
                    <SectionHeader
                        icon={ShieldCheck}
                        title="Bảo mật tài khoản"
                        description="Thiết lập mật khẩu đăng nhập."
                    />

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* PASSWORD */}
                        <PasswordInput
                            label="Mật khẩu"
                            name="password"
                            placeholder="Nhập mật khẩu"
                            value={form.password}
                            onChange={handleChange}
                            showPassword={showPassword}
                            setShowPassword={setShowPassword}
                            disabled={loading}
                        />

                        {/* CONFIRM PASSWORD */}
                        <PasswordInput
                            label="Xác nhận mật khẩu"
                            name="confirmPassword"
                            placeholder="Nhập lại mật khẩu"
                            value={form.confirmPassword}
                            onChange={handleChange}
                            showPassword={showConfirmPassword}
                            setShowPassword={setShowConfirmPassword}
                            disabled={loading}
                        />
                    </div>
                </section>

                <div className="flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
                        <UserRoundPlus size={19} />
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-orange-900">Tài khoản khách hàng</p>

                        <p className="mt-1 text-xs leading-relaxed text-orange-700">
                            Tài khoản đăng ký tại đây được sử dụng để đặt lịch, theo dõi yêu cầu và sử dụng các dịch vụ
                            của KingTech.
                        </p>
                    </div>
                </div>

                {error && (
                    <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                        <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-500" />

                        <div>
                            <p className="text-sm font-semibold text-red-700">Không thể đăng ký</p>

                            <p className="mt-1 break-words text-sm leading-relaxed text-red-600">{error}</p>
                        </div>
                    </div>
                )}
                <button
                    type="submit"
                    disabled={loading}
                    className="group flex h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-orange-500 text-sm font-semibold text-white shadow-[0_5px_15px_rgba(249,115,22,0.22)] transition-all duration-200 hover:bg-orange-600 hover:shadow-[0_8px_20px_rgba(249,115,22,0.3)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        <>
                            <Loader2 size={19} className="animate-spin" />
                            Đang xử lý...
                        </>
                    ) : (
                        <>
                            Tạo tài khoản
                            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                        </>
                    )}
                </button>
                <div className="text-center">
                    <p className="text-sm text-slate-500">
                        Đã có tài khoản?{' '}
                        <Link
                            to="/login"
                            onClick={(e) => {
                                if (loading) {
                                    e.preventDefault();
                                }
                            }}
                            className="font-semibold text-orange-500 transition-colors hover:text-orange-700 hover:underline"
                        >
                            Đăng nhập ngay
                        </Link>
                    </p>
                </div>
                <div className="flex items-center justify-center gap-2 border-t border-slate-100 pt-5">
                    <ShieldCheck size={16} className="text-slate-400" />

                    <span className="text-xs text-slate-400">Hệ thống đăng ký KingTech</span>
                </div>
            </form>

            <LoadingOverlay show={loading} />
        </div>
    );
}

function SectionHeader({ icon: Icon, title, description }) {
    return (
        <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                <Icon size={21} />
            </div>

            <div>
                <h3 className="text-sm font-bold text-slate-800">{title}</h3>

                <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>
        </div>
    );
}

function FieldLabel({ htmlFor, label }) {
    return (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-slate-700">
            {label}

            <span className="ml-1 text-red-500">*</span>
        </label>
    );
}


function Input({ icon: Icon, label, name, ...props }) {
    const id = `register-${name}`;

    return (
        <div className="min-w-0 space-y-2">
            <FieldLabel htmlFor={id} label={label} />

            <div className="group relative">
                <Icon
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500"
                />

                <input {...props} id={id} name={name} required className={`${INPUT_CLASS} pl-11 pr-4`} />
            </div>
        </div>
    );
}

function PasswordInput({ label, name, placeholder, value, onChange, showPassword, setShowPassword, disabled }) {
    const id = `register-${name}`;

    return (
        <div className="min-w-0 space-y-2">
            <FieldLabel htmlFor={id} label={label} />

            <div className="group relative">
                <Lock
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-orange-500"
                />

                <input
                    id={id}
                    type={showPassword ? 'text' : 'password'}
                    name={name}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    autoComplete="new-password"
                    required
                    className={`${INPUT_CLASS} pl-11 pr-12`}
                />

                <button
                    type="button"
                    disabled={disabled}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
        </div>
    );
}
