import {
    LayoutDashboard,
    Users,
    Wrench,
    MessageSquareText,
    Bell,
    BrainCircuit,
    UserRoundCog,
    MapPin,
    Gift,
    TicketPercent,
} from 'lucide-react';

export const menuGroups = [
    {
        title: 'TỔNG QUAN',
        items: [
            {
                key: 'dashboard',
                label: 'Trang tổng quan',
                icon: LayoutDashboard,
            },
        ],
    },
    {
        title: 'QUẢN LÝ VẬN HÀNH',
        items: [
            {
                key: 'users-customer',
                label: 'Khách hàng',
                icon: Users,
            },
            {
                key: 'users-technician',
                label: 'Kỹ thuật viên',
                icon: Wrench,
            },
            {
                key: 'manage-feedback',
                label: 'Phản hồi khách hàng',
                icon: MessageSquareText,
            },
            {
                key: 'manage-notification',
                label: 'Thông báo',
                icon: Bell,
            },
            {
                key: 'manage-location',
                label: 'Quản lý vị trí',
                icon: MapPin,
            },
        ],
    },
    {
        title: 'QUẢN LÝ KHUYẾN MÃI',
        items: [
            {
                key: 'manage-promotions',
                label: 'Chương trình khuyến mãi',
                icon: Gift,
            },
            {
                key: 'manage-vouchers',
                label: 'Quản lý voucher',
                icon: TicketPercent,
            },
        ],
    },
    {
        title: 'TRÍ TUỆ NHÂN TẠO',
        items: [
            {
                key: 'ai-examples',
                label: 'Quản lý AI ChatBot',
                icon: BrainCircuit,
            },
        ],
    },
    {
        title: 'TÀI KHOẢN',
        items: [
            {
                key: 'staff-profile',
                label: 'Thông tin cá nhân',
                icon: UserRoundCog,
            },
        ],
    },
];
