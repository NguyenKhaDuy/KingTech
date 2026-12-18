import { LayoutDashboard } from 'lucide-react';
import logo from '../../../assets/logo.png';

export default function Header() {
    return (
        <header className="sticky top-0 z-40 flex h-[73px] w-full shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
            {/* LEFT */}
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-500">
                    <LayoutDashboard size={23} strokeWidth={1.8} />
                </div>

                <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-800">
                        KingTech <span className="text-orange-500">Admin</span>
                    </h2>

                    <p className="text-xs font-medium text-slate-400">Hệ thống quản trị</p>
                </div>
            </div>

            {/* RIGHT */}
            <div className="flex items-center gap-5">
                {/* SYSTEM STATUS */}
                <div className="hidden items-center gap-2 md:flex">
                    <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />

                        <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                    </span>

                    <span className="text-xs font-medium text-slate-500">Phiên quản trị</span>
                </div>

                {/* DIVIDER */}
                <div className="hidden h-8 w-px bg-slate-200 md:block" />

                {/* ADMIN PROFILE */}
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <img
                            src={logo}
                            alt="KingTech"
                            className="h-10 w-10 rounded-full border-2 border-orange-100 bg-orange-50 object-contain p-0.5"
                        />

                        <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
                    </div>

                    <div className="hidden sm:block">
                        <p className="text-sm font-semibold text-slate-800">Administrator</p>

                        <p className="mt-0.5 text-xs text-slate-400">Quản trị viên</p>
                    </div>
                </div>
            </div>

            {/* BOTTOM ACCENT */}
            <div className="absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-orange-500 via-orange-300 to-transparent" />
        </header>
    );
}
