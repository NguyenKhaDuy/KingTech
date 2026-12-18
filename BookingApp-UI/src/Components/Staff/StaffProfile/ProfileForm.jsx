import React from 'react';
import { UserRound, Pencil, Mail, Loader2, Save, CalendarDays, RefreshCw } from 'lucide-react';
import { fieldClass } from './profileUtils';
import Info from './ProfileInfo';
export default function ProfileForm({ profile, editing, busy, setEditing, form, setForm, save, cancel, saving }) {
    const field = (key, label, type = 'text') => (
        <label className="flex min-w-0 flex-col gap-2">
            <span className="text-sm font-semibold text-slate-700">{label}</span>
            <input
                type={type}
                className={fieldClass}
                value={form[key]}
                disabled={!editing || busy}
                onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
            />
        </label>
    );
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <UserRound size={22} />
                    </div>
                    <div>
                        <h2 className="font-bold text-slate-900">Hồ sơ cá nhân</h2>
                        <p className="text-xs text-slate-500">Thông tin liên hệ và cá nhân</p>
                    </div>
                </div>
                {!editing && (
                    <button
                        disabled={busy}
                        onClick={() => setEditing(true)}
                        className="flex items-center gap-2 rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-100"
                    >
                        <Pencil size={16} /> Chỉnh sửa
                    </button>
                )}
            </div>
            <form onSubmit={save} className="space-y-5 p-5">
                <div className="grid gap-5 md:grid-cols-2">
                    {field('full_name', 'Họ và tên')}
                    {field('phone_number', 'Số điện thoại', 'tel')}
                    <label className="flex min-w-0 flex-col gap-2">
                        <span className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <Mail size={16} /> Email
                        </span>
                        <input type="email" className={fieldClass} value={profile.email ?? ''} disabled />
                        <span className="text-xs text-slate-500">Email không được phép chỉnh sửa.</span>
                    </label>
                    {field('dob', 'Ngày sinh', 'date')}
                    <label className="flex flex-col gap-2">
                        <span className="text-sm font-semibold text-slate-700">Giới tính</span>
                        <select
                            className={fieldClass}
                            disabled={!editing || busy}
                            value={form.gender}
                            onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
                        >
                            <option value="">Chọn giới tính</option>
                            <option value="Nam">Nam</option>
                            <option value="Nữ">Nữ</option>
                        </select>
                    </label>
                    <label className="flex flex-col gap-2 md:col-span-2">
                        <span className="text-sm font-semibold text-slate-700">Địa chỉ</span>
                        <textarea
                            rows={3}
                            className={fieldClass}
                            disabled={!editing || busy}
                            value={form.address}
                            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                        />
                    </label>
                </div>
                {editing && (
                    <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={cancel}
                            className="rounded-xl border px-5 py-3 text-sm font-semibold text-slate-600"
                        >
                            Hủy thay đổi
                        </button>
                        <button
                            type="submit"
                            disabled={busy}
                            className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                        >
                            {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />} Lưu thay đổi
                        </button>
                    </div>
                )}
            </form>
            <div className="mx-5 mb-5 grid gap-3 sm:grid-cols-2">
                <Info icon={CalendarDays} label="Ngày tạo tài khoản" value={profile.createdAt || profile.created_at} />
                <Info icon={RefreshCw} label="Cập nhật gần nhất" value={profile.updatedAt || profile.updated_at} />
            </div>
        </section>
    );
}
