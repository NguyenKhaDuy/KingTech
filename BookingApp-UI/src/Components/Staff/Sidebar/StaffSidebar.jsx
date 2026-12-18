import React from 'react';
import SidebarHeader from './SidebarHeader';
import SidebarMenu from './SidebarMenu';
import SidebarLogout from './SidebarLogout';
import useStaffSidebar from './useStaffSidebar';

export default function StaffSidebar({ active, setActive, open, setOpen }) {
    const { handleLogout, loggingOut } = useStaffSidebar();
    return (
        <aside className={`flex h-screen shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white transition-[width] duration-300 motion-reduce:transition-none ${open ? 'w-64' : 'w-20'}`}>
            <SidebarHeader open={open} setOpen={setOpen} />
            <SidebarMenu active={active} setActive={setActive} open={open} />
            <SidebarLogout open={open} handleLogout={handleLogout} loggingOut={loggingOut} />
        </aside>
    );
}
