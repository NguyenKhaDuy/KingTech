import { BrowserRouter, Route, Routes } from 'react-router-dom';
import './App.css';

import HomePage from './Pages/Client/HomePage/HomePage';
import Notification from './Pages/Client/Notification/Notification';
import ServicePage from './Pages/Client/ServicePage/ServicePage';
import TechnicianPage from './Pages/Client/TechnicianPage/TechnicianPage';
import TechnicianDetailPage from './Pages/Client/TechnicianDetailPage/TechnicianDetailPage';
import Register from './Pages/Client/Register/RegisterPage';
import LoginPage from './Pages/Client/Login/LoginPage';
import ProfilePage from './Pages/Client/ProfilePage/ProfilePage';
import RequestPage from './Pages/Client/RequestPage/RequestPage';
import ForgotPassword from './Pages/Client/ForgotPasswordPage/ForgotPasswordPage';
import BookingPage from './Pages/Client/BookingPage/BookingPage';
import ContactPage from './Pages/Client/ContactPage/ContactPage';
import PaymentSuccess from './Pages/PaymentSuccess/PaymentSuccess';

// Layouts
import ClientLayout from './Layouts/ClientLayout/ClientLayout';
import DashboardLayout from './Layouts/AdminLayout/DashboardLayout';
import TechnicianLayout from './Layouts/TechnicianLayout/TechnicianLayout';
import StaffLayout from './Layouts/StaffLayout/StaffLayout';

// Context
import { WebSocketProvider } from './Context/WebSocketProvider';

function App() {
    return (
        <BrowserRouter>
            <WebSocketProvider>
                <Routes>
                    {/* CLIENT LAYOUT */}
                    <Route element={<ClientLayout />}>
                        <Route path="/" element={<HomePage />} />

                        <Route
                            path="/notification/detail"
                            element={<Notification />}
                        />

                        <Route
                            path="/services"
                            element={<ServicePage />}
                        />

                        <Route
                            path="/technicians"
                            element={<TechnicianPage />}
                        />

                        <Route
                            path="/technicians/techniciandetail/:id_user"
                            element={<TechnicianDetailPage />}
                        />

                        <Route path="/login" element={<LoginPage />} />

                        <Route path="/register" element={<Register />} />

                        <Route path="/profile" element={<ProfilePage />} />

                        <Route path="/request" element={<RequestPage />} />

                        <Route
                            path="/forgot-password"
                            element={<ForgotPassword />}
                        />

                        <Route path="/booking" element={<BookingPage />} />

                        <Route
                            path="/booking/:idTech"
                            element={<BookingPage />}
                        />

                        <Route path="/contact" element={<ContactPage />} />

                        <Route
                            path="/payment-success"
                            element={<PaymentSuccess />}
                        />
                    </Route>

                    {/* ADMIN LAYOUT */}
                    <Route
                        path="/admin/home"
                        element={<DashboardLayout />}
                    />

                    {/* TECHNICIAN LAYOUT */}
                    <Route
                        path="/technician/home"
                        element={<TechnicianLayout />}
                    />

                    {/* STAFF LAYOUT */}
                    <Route
                        path="/staff/home"
                        element={<StaffLayout />}
                    />
                </Routes>
            </WebSocketProvider>
        </BrowserRouter>
    );
}

export default App;