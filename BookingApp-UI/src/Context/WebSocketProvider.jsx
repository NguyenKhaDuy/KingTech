import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { connectWebSocket, disconnectWebSocket } from '../utils/stompClient';
import getCookie from '../utils/getToken';

export function WebSocketProvider({ children }) {
    const initialized = useRef(false);
    const location = useLocation();

    useEffect(() => {
        const token = getCookie('token');

        if (token && !initialized.current) {
            connectWebSocket(token);
            initialized.current = true;
        }

        if (!token && initialized.current) {
            disconnectWebSocket();
            initialized.current = false;
        }
    }, [location.pathname]);

    return children;
}
