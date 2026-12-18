import { useEffect, useState } from 'react';

import StaffSidebar from '../../Components/Staff/Sidebar/StaffSidebar';
import StaffHeader from '../../Components/Staff/Header/StaffHeader';
import StaffHome from '../../Pages/Staff/StaffHome/StaffHome';

export default function StaffLayout() {
    const [active, setActive] = useState(() => {
        return localStorage.getItem('staffActiveMenu') || 'dashboard';
    });

    const [open, setOpen] = useState(true);

    useEffect(() => {
        document.title = 'Staff Dashboard - KingTech';
    }, []);

    useEffect(() => {
        localStorage.setItem('staffActiveMenu', active);
    }, [active]);

    return (
        <div className="flex h-screen w-full overflow-hidden bg-slate-50">
            <StaffSidebar
                active={active}
                setActive={setActive}
                open={open}
                setOpen={setOpen}
            />

            <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
                <StaffHeader />

                <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6">
                    <StaffHome
                        active={active}
                        setActive={setActive}
                    />
                </div>
            </main>
        </div>
    );
}