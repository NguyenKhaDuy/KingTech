import React from 'react';
import { menuGroups } from './menuGroups';
import SidebarMenuItem from './SidebarMenuItem';

export default function SidebarMenu({ active, setActive, open }) {
    return (
        <nav aria-label="Menu nhân viên" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">
            {menuGroups.map((group, index) => (
                <div key={group.title} className="mb-5 last:mb-0">
                    {open ? <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-slate-400">{group.title}</p> : index > 0 && <div className="mx-2 mb-3 border-t border-slate-100" />}
                    <div className="space-y-1">
                        {group.items.map((item) => <SidebarMenuItem key={item.key} item={item} selected={active === item.key} setActive={setActive} open={open} />)}
                    </div>
                </div>
            ))}
        </nav>
    );
}
