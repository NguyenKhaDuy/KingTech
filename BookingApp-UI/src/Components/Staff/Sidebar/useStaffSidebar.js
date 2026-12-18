import { useContext, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext';
import apiClient from '../../../utils/apiClient';

export default function useStaffSidebar() {
    const navigate = useNavigate();
    const { setUser } = useContext(UserContext);
    const { showToast } = useToast();
    const [loggingOut, setLoggingOut] = useState(false);
    const pending = useRef(false);

    const handleLogout = async () => {
        if (pending.current) return;
        pending.current = true;
        setLoggingOut(true);
        try {
            await apiClient.post('/logout/', {});
            localStorage.removeItem('user');
            localStorage.removeItem('staffActiveMenu');
            document.cookie = 'token=; Max-Age=0; path=/';
            setUser(null);
            navigate('/login', { replace: true });
        } catch (error) {
            showToast(error.response?.data?.message || 'Đăng xuất thất bại. Vui lòng thử lại.', 'error');
        } finally {
            pending.current = false;
            setLoggingOut(false);
        }
    };
    return { handleLogout, loggingOut };
}
