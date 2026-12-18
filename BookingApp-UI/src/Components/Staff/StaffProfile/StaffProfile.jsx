import React from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import useStaffProfile from './useStaffProfile';
import ProfileHeader from './ProfileHeader';
import ProfileCard from './ProfileCard';
import ProfileForm from './ProfileForm';
import AvatarModal from './AvatarModal';
import StaffPassword from './StaffPassword';
export default function StaffProfile() {
    const state = useStaffProfile();
    const { loading, error, load, profile, busy, editing, avatarFile } = state;
    return (
        <main className="mx-auto flex w-full min-w-0 max-w-7xl flex-col gap-5 p-3 sm:p-5">
            <ProfileHeader {...state} />
            {loading && !profile ? (
                <div className="flex min-h-64 items-center justify-center gap-3 rounded-2xl border bg-white text-slate-500">
                    <Loader2 className="animate-spin text-orange-500" /> Đang tải hồ sơ...
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
                    <div className="flex gap-2">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                    <button onClick={() => load()} className="mt-3 font-semibold underline">
                        Thử lại
                    </button>
                </div>
            ) : (
                profile && (
                    <div className="grid min-w-0 grid-cols-1 items-start gap-5 xl:grid-cols-[320px_minmax(0,1fr)]">
                        <ProfileCard {...state} />
                        <div className="min-w-0 space-y-5">
                            <ProfileForm {...state} />
                            <StaffPassword profile={profile} disabled={busy || editing || !!avatarFile} />
                        </div>
                    </div>
                )
            )}
            {avatarFile && <AvatarModal {...state} />}
        </main>
    );
}
