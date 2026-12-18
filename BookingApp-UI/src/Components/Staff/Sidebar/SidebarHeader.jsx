import React from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import logo from '../../../assets/logo.png';

export default function SidebarHeader({ open, setOpen }) {
    return (
        <div className="shrink-0 bg-white">

            <div className={`flex h-[73px] items-center ${open ? 'justify-between gap-2 px-4' : 'justify-center'} `}>
                {/* BRAND */}

                <div className="flex min-w-0 items-center gap-3">
                    {/* LOGO */}

                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <img src={logo} alt="KingTech" className="h-6 w-6 object-contain" />
                    </div>

                    {/* BRAND INFORMATION */}

                    {open && (
                        <div className="min-w-0">
                            <h2 className="truncate text-lg font-bold tracking-tight text-slate-900">KingTech Staff</h2>

                            <p className="mt-0.5 truncate text-xs text-slate-500">Staff Portal</p>
                        </div>
                    )}
                </div>

                {/* COLLAPSE BUTTON */}

                {open && (
                    <button
                        type="button"
                        title="Thu gọn menu"
                        aria-label="Thu gọn menu"
                        aria-expanded={open}
                        onClick={() => setOpen(false)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition-all duration-200 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 active:scale-95"
                    >
                        <PanelLeftClose size={19} strokeWidth={1.8} />
                    </button>
                )}
            </div>

            <div className="h-[2px] w-full bg-gradient-to-r from-orange-500 via-orange-300 to-orange-50" />

            {!open && (
                <div className="flex justify-center px-3 pt-4">
                    <button
                        type="button"
                        title="Mở rộng menu"
                        aria-label="Mở rộng menu"
                        aria-expanded={open}
                        onClick={() => setOpen(true)}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition-all duration-200 hover:border-orange-200 hover:bg-orange-50 hover:text-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-300 active:scale-95"
                    >
                        <PanelLeftOpen size={21} strokeWidth={1.8} />
                    </button>
                </div>
            )}
        </div>
    );
}
