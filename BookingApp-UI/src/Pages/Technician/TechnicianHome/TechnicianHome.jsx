import { useEffect, useState, useContext, useRef, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import TechnicianDashboard from '../../../Components/Technician/TechnicianDashboard/TechnicianDashboard';
import RepairRequest from '../../../Components/Technician/RepairRequest/RepairRequest';
import Notification from '../../../Components/Technician/Notifications/Notifications';
import Account from '../../../Components/Technician/Account/Account';
import SkillManager from '../../../Components/Technician/SkillManager/SkillManager';
import LocationManager from '../../../Components/Technician/LocationManager/LocationManager';
import apiClient from '../../../utils/apiClient';
import { UserContext } from '../../../Context/UserContext';
import { addWebSocketListener } from '../../../utils/stompClient';
import { useToast } from '../../../Context/ToastContext';
import getCookie from '../../../utils/getToken';
import TechnicianScheduleList from '../../../Components/Technician/TechnicianScheduleList/TechnicianScheduleList';
import EmailManager from '../../../Components/Technician/EmailManager/EmailManager';
import PasswordManager from '../../../Components/Technician/PasswordManager/PasswordManager';
import ServiceManager from '../../../Components/Technician/ServiceManager/ServiceManager';
import { Bell, Clock, X, Check } from 'lucide-react';
export default function TechnicianHome({ active }) {
    const { showToast } = useToast();
    const { user, setUser } = useContext(UserContext);
    const [open, setOpen] = useState(false);

    const [notification, setNotification] = useState(null);
    const [countdown, setCountdown] = useState(60);

    const actionRef = useRef(false);
    const [processing, setProcessing] = useState(false);
    const technicianId = user?.id_user;

    useEffect(() => {
        const controller = new AbortController();
        const fetchUser = async () => {
            try {
                const res = await apiClient.get('/me/', { signal: controller.signal });
                if (controller.signal.aborted) return;
                if (res.data?.id_user) {
                    setUser(res.data);
                    localStorage.setItem('user', JSON.stringify(res.data));
                }
            } catch (error) {
                if (!controller.signal.aborted) console.error('Lỗi tải tài khoản:', error);
            }
        };
        fetchUser();
        return () => controller.abort();
    }, [setUser]);

    // AUTH + WEBSOCKET
    useEffect(() => {
        if (!technicianId) return;
        const token = getCookie('token');
        if (!token) return;
        try {
            if (!(jwtDecode(token).roles || []).includes('TECHNICIAN')) return;
        } catch {
            return;
        }
        const unsubscribe = addWebSocketListener((msg) => {
            if (msg.type === 'REQUEST_CREATED') {
                setNotification(msg);
                setCountdown(60);
                setOpen(true);
            } else {
                showToast(msg.body, 'success');
                setOpen(false);
                setNotification(null);
            }
        });
        return () => unsubscribe();
    }, [technicianId, showToast]);

    const handleAction = useCallback(async (accept) => {
        if (!notification || actionRef.current) return;
        const id_request = notification.id_request;
        if (!technicianId || !id_request) {
            showToast('Thiếu thông tin yêu cầu hoặc kỹ thuật viên', 'error');
            setOpen(false);
            setNotification(null);
            return;
        }
        actionRef.current = true;
        setProcessing(true);
        try {
            await apiClient.put(
                accept ? '/technician/accept-request/' : '/technician/refuse-request/',
                { id_technician: technicianId, id_request },
            );
        } catch (error) {
            showToast(error.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại', 'error');
        } finally {
            setNotification((current) => current === notification ? null : current);
            actionRef.current = false;
            setProcessing(false);
        }
    }, [notification, technicianId, showToast]);

    const handleAccept = () => handleAction(true);
    const handleReject = () => handleAction(false);

    // Countdown: không gọi API bên trong state updater
    useEffect(() => {
        if (!open || !notification || processing || countdown <= 0) return;
        const timer = setTimeout(() => setCountdown((prev) => Math.max(0, prev - 1)), 1000);
        return () => clearTimeout(timer);
    }, [open, notification, processing, countdown]);

    useEffect(() => {
        if (open && notification && countdown === 0 && !processing) {
            handleAction(false);
        }
    }, [open, notification, countdown, processing, handleAction]);

    useEffect(() => {
        const query = new URLSearchParams(window.location.search);

        const payment = query.get('payment');

        if (payment === 'success') {
            showToast('Thanh toán công nợ thành công', 'success');
        }

        if (payment === 'failed') {
            showToast('Thanh toán công nợ thất bại', 'error');
        }

        if (payment === 'success' || payment === 'failed') {
            window.history.replaceState({}, '', '/technician/home');
        }
    }, []);
    return (
        <>
            {/*  POPUP NOTIFICATION  */}
            {open && notification && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm backdrop-blur-sm flex items-center justify-center z-50 px-4">
                    <div
                        className="
                bg-white w-full max-w-md
                rounded-2xl shadow-2xl
                overflow-hidden
                animate-fadeIn
            "
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b">
                            <div className="flex items-center gap-3">
                                <div className="w-11 h-11 rounded-full bg-orange-100 flex items-center justify-center">
                                    <Bell className="w-5 h-5 text-orange-500" />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">Yêu cầu đặt lịch</h2>

                                    <p className="text-xs text-gray-400 mt-0.5">Thông báo mới</p>
                                </div>
                            </div>

                            {/* Close */}
                            <button
                                onClick={handleReject}
                                disabled={processing}
                                className="
                        w-9 h-9 rounded-full
                        flex items-center justify-center
                        text-gray-400
                        hover:bg-gray-100
                        hover:text-gray-600
                        transition
                    "
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="px-6 py-6">
                            <h3 className="text-base font-semibold text-gray-900 mb-2">{notification.title}</h3>

                            <p className="text-gray-600 text-sm leading-relaxed">{notification.body}</p>

                            {/* Countdown */}
                            <div className="mt-5 flex items-center justify-center">
                                <div
                                    className="
                            inline-flex items-center gap-2
                            px-4 py-2
                            rounded-full
                            bg-red-50
                            text-red-500
                            text-sm font-medium
                        "
                                >
                                    <Clock className="w-4 h-4" />

                                    <span>
                                        Tự đóng sau <strong>{countdown}s</strong>
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-5 bg-gray-50 border-t">
                            <div className="flex gap-3">
                                {/* Reject */}
                                <button
                                    onClick={handleReject}
                                disabled={processing}
                                    className="
                            flex-1
                            flex items-center justify-center gap-2
                            px-4 py-3
                            rounded-xl
                            border border-gray-300
                            bg-white
                            text-gray-700
                            font-semibold
                            hover:bg-gray-100
                            transition
                        "
                                >
                                    <X className="w-4 h-4" />
                                    Từ chối
                                </button>

                                {/* Accept */}
                                <button
                                    onClick={handleAccept}
                                    disabled={processing}
                                    className="
                            flex-1
                            flex items-center justify-center gap-2
                            px-4 py-3
                            rounded-xl
                            bg-green-600
                            text-white
                            font-semibold
                            hover:bg-green-700
                            shadow-sm
                            transition
                        "
                                >
                                    <Check className="w-4 h-4" />
                                    Chấp nhận
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/*  MAIN CONTENT  */}
            <div className="space-y-6">
                {active === 'dashboard' && <TechnicianDashboard />}
                {active === 'orders' && <RepairRequest />}
                {active === 'notifications' && <Notification />}
                {active === 'schedules' && <TechnicianScheduleList />}
                {active === 'location' && <LocationManager />}
                {active === 'skills' && <SkillManager />}
                {active === 'services' && <ServiceManager />}
                {active === 'email' && <EmailManager />}
                {active === 'password' && <PasswordManager />}
                {active === 'account' && <Account />}
            </div>
        </>
    );
}
