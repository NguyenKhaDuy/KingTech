import React from 'react';
import { Camera, ShieldCheck, IdCard, Building2, BriefcaseBusiness, CalendarDays } from 'lucide-react';
import avatarDefault from '../../../assets/default-avatar.jpg';
import { avatarSrc, STATUS, dateDisplay } from './profileUtils';
import Info from './ProfileInfo';
export default function ProfileCard({ profile, busy, editing, fileRef, chooseAvatar }) {
    const status = profile.statusAccount ?? profile.status_account;
    return (
        <section className="self-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-28 overflow-hidden bg-gradient-to-br from-orange-400 to-orange-600">
                <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full border-[24px] border-white/10" />
            </div>
            <div className="px-5 pb-5">
                <div className="relative mx-auto -mt-12 w-fit">
                    <img
                        src={avatarSrc(profile.avatarBase64)}
                        onError={(e) => {
                            if (e.currentTarget.getAttribute('src') !== avatarDefault)
                                e.currentTarget.src = avatarDefault;
                        }}
                        alt="Ảnh đại diện"
                        className="h-24 w-24 rounded-full border-4 border-white bg-white object-cover shadow"
                    />
                    <button
                        type="button"
                        title="Đổi ảnh đại diện"
                        disabled={busy || editing}
                        onClick={() => fileRef.current?.click()}
                        className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-orange-500 p-2 text-white disabled:opacity-50"
                    >
                        <Camera size={17} />
                    </button>
                </div>
                <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={chooseAvatar}
                />
                <div className="mt-3 text-center">
                    <h2 className="break-words text-xl font-bold text-slate-900">{profile.full_name || 'Nhân viên'}</h2>
                    <p className="text-sm text-slate-500">{profile.position || 'Nhân viên KingTech'}</p>
                    <span
                        className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : status === 'LOCKED' ? 'bg-red-50 text-red-700' : status === 'SUSPENDED' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'}`}
                    >
                        <ShieldCheck size={14} />
                        {STATUS[status] || status || 'Chưa xác định'}
                    </span>
                </div>
                <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
                    <Info icon={IdCard} label="ID nhân viên" value={profile.id_user} />
                    <Info icon={Building2} label="Phòng ban" value={profile.department} />
                    <Info icon={BriefcaseBusiness} label="Chức vụ" value={profile.position} />
                    <Info icon={CalendarDays} label="Ngày vào làm" value={dateDisplay(profile.hiredAt)} />
                    <Info icon={ShieldCheck} label="Trạng thái nhân viên" value={profile.status_staff} />
                </div>
            </div>
        </section>
    );
}
