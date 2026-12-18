import AdminSidebar from '../../Components/Admin/Sidebar/AdminSidebar';
import Header from '../../Components/Admin/Header/Header';
import AdminHome from '../../Pages/Admin/AdminHome/AdminHome';
import { useEffect, useState } from 'react';

export default function DashboardLayout() {
    // Lấy menu đang hoạt động trước khi reload
    const [active, setActive] = useState(() => {
        return localStorage.getItem('adminActiveMenu') || 'dashboard';
    });

    const [open, setOpen] = useState(true);

    // Tiêu đề trang
    useEffect(() => {
        document.title = 'Admin Dashboard - Booking app';
    }, []);

    // Lưu menu mỗi khi người dùng chuyển trang
    useEffect(() => {
        localStorage.setItem('adminActiveMenu', active);
    }, [active]);

    return (
        <div className="flex min-h-screen bg-gray-50">
            {/* Sidebar */}
            <AdminSidebar
                active={active}
                setActive={setActive}
                open={open}
                setOpen={setOpen}
            />

            {/* Main content */}
            <div
                className={`flex flex-1 flex-col transition-all duration-300 ${
                    open ? 'ml-64' : 'ml-20'
                }`}
            >
                <Header />

                <div className="overflow-y-auto p-6">
                    <AdminHome active={active} />
                </div>
            </div>
        </div>
    );
}