import apiClient from '../../../utils/apiClient';
import { useEffect, useState } from 'react';
import { Eye, FileText } from 'lucide-react';
import InvoiceCreate from '../InvoiceCreate/InvoiceCreate';
import RepairRequestDetail from '../RepairRequestDetail/RepairRequestDetail';
import InvoiceDetailModal from '../InvoiceDetailModal/InvoiceDetailModal';
import { ChevronLeft, ChevronRight, Wrench } from 'lucide-react'; // >>> ADDED ICON
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import { useToast } from '../../../Context/ToastContext';

export default function RepairRequest() {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [openInvoice, setOpenInvoice] = useState(false);
    const [openDetail, setOpenDetail] = useState(false);
    const [openInvoiceDetail, setOpenInvoiceDetail] = useState(false);
    const { showToast } = useToast();
    const [page, setPage] = useState(1);
    const [totalPage, setTotalPage] = useState(1);

    const [openStatus, setOpenStatus] = useState(false);
    const [newStatus, setNewStatus] = useState(null);

    useEffect(() => {
        const controller = new AbortController();
        fetchOrders(page, controller.signal);
        return () => controller.abort();
    }, [page]);

    const fetchOrders = async (pageNo = 1, signal) => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            if (!user?.id_user) return;
            setLoading(true);
            const res = await apiClient.get(`/technician/request/id_tech=${encodeURIComponent(user.id_user)}`, {
                params: { pageNo },
                signal,
            });

            if (signal?.aborted) return;
            setOrders(Array.isArray(res.data?.data) ? res.data.data : []);
            setPage(Number(res.data?.current_page) || pageNo);
            setTotalPage(Math.max(1, Number(res.data?.total_page) || 1));
        } catch (err) {
            if (signal?.aborted || err.code === 'ERR_CANCELED') return;
            console.error(err);
            showToast(err.response?.data?.message || 'Không thể tải đơn hàng', 'error');
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    };

    const STATUS = {
        COMPLETED: 'COMPLETED',
        RECEIVING: 'RECEIVING',
        INCOMPLETE: 'INCOMPLETE',
        CANCEL: 'CANCEL',
        RECEIVED: 'RECEIVED',
    };

    const isCompleted = (status) => status === STATUS.COMPLETED;
    const hasInvoice = (order) => !!order?.invoices?.id_invoices;

    const statusClass = (status) => {
        switch (status) {
            case STATUS.COMPLETED:
                return 'text-green-600 bg-green-50';
            case STATUS.RECEIVING:
                return 'text-orange-600 bg-orange-50';
            case STATUS.CANCEL:
                return 'text-red-600 bg-red-50';
            default:
                return 'text-gray-600 bg-gray-100';
        }
    };

    const updateStatusAPI = async () => {
        if (loading || !newStatus || !selectedOrder) return;
        try {
            setLoading(true);
            await apiClient.put(
                '/technician/update-staus/request/',
                {
                    id_request: selectedOrder.id_request,
                    id_status: newStatus,
                },
            );
            setOpenStatus(false);
            setNewStatus(null);
            await fetchOrders(page);
            showToast('Cập nhật trạng thái yêu cầu thành công', 'success');
        } catch (err) {
            showToast(err.response?.data?.message || 'Cập nhật trạng thái yêu cầu không thành công', 'error');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-semibold mb-4">Đơn hàng</h1>

            <div className="bg-white p-4 rounded-xl shadow">
                <div className="hidden md:block">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b text-gray-600">
                                <th className="p-3">Khách hàng</th>
                                <th>Dịch vụ</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map((o) => (
                                <tr key={o.id_request} className="border-b hover:bg-gray-50">
                                    <td className="p-3 font-medium text-center align-middle">
                                        {o.customer?.full_name}
                                    </td>

                                    <td className="text-center align-middle">{o.name_service}</td>

                                    <td className="text-center align-middle">
                                        <span
                                            className={`inline-block px-3 py-1 rounded-full text-sm ${statusClass(o.status_code)}`}
                                        >
                                            {o.status_code}
                                        </span>
                                    </td>

                                    <td className="p-3">
                                        <div className="flex items-center gap-2 justify-center">
                                            {/* Chi tiết */}
                                            <button
                                                onClick={() => {
                                                    setSelectedOrder(o);
                                                    setOpenDetail(true);
                                                }}
                                                className="flex items-center gap-2 px-3 h-9 border rounded-lg text-sm hover:bg-blue-50"
                                            >
                                                <Eye size={16} />
                                                Chi tiết
                                            </button>

                                            <button
                                                disabled={
                                                    o.status_code !== STATUS.RECEIVED &&
                                                    o.status_code !== STATUS.RECEIVING &&
                                                    o.status_code !== STATUS.INCOMPLETE
                                                }
                                                onClick={() => {
                                                    setSelectedOrder(o);
                                                    setNewStatus(null);
                                                    setOpenStatus(true);
                                                }}
                                                className={`flex items-center gap-2 px-3 h-9 rounded-lg text-sm ${
                                                    o.status_code === STATUS.RECEIVED ||
                                                    o.status_code === STATUS.RECEIVING ||
                                                    o.status_code === STATUS.INCOMPLETE
                                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                }`}
                                            >
                                                <Wrench size={16} />
                                                Cập nhật trạng thái
                                            </button>

                                            {/* Tạo hóa đơn */}
                                            <button
                                                disabled={!isCompleted(o.status_code) || hasInvoice(o)}
                                                onClick={() => {
                                                    setSelectedOrder(o);
                                                    setOpenInvoice(true);
                                                }}
                                                className={`px-3 h-9 rounded-lg text-sm ${
                                                    !isCompleted(o.status_code) || hasInvoice(o)
                                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                        : 'bg-orange-500 text-white hover:bg-orange-600'
                                                }`}
                                            >
                                                Tạo hóa đơn
                                            </button>

                                            {/* Xem hóa đơn */}
                                            <button
                                                disabled={!hasInvoice(o)}
                                                onClick={() => {
                                                    setSelectedOrder(o);
                                                    setOpenInvoiceDetail(true);
                                                }}
                                                className={`flex items-center gap-2 px-3 h-9 rounded-lg text-sm ${
                                                    hasInvoice(o)
                                                        ? 'bg-green-600 text-white'
                                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                                }`}
                                            >
                                                <FileText size={16} />
                                                Xem hóa đơn
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {totalPage > 0 && (
                    <div className="flex justify-center gap-2 mt-6">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                            className="px-4 py-2 border rounded flex items-center gap-1 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft size={18} />
                            <span>Trước</span>
                        </button>

                        {[...Array(totalPage)].map((_, i) => (
                            <button
                                key={i}
                                onClick={() => setPage(i + 1)}
                                className={`px-3 py-2 rounded font-medium min-w-[36px] ${
                                    page === i + 1
                                        ? 'bg-orange-500 text-white shadow'
                                        : 'border text-gray-700 hover:bg-gray-100'
                                }`}
                            >
                                {i + 1}
                            </button>
                        ))}

                        <button
                            disabled={page === totalPage}
                            onClick={() => setPage(page + 1)}
                            className="px-4 py-2 border rounded flex items-center gap-1 text-gray-700 hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <span>Sau</span>
                            <ChevronRight size={18} />
                        </button>
                    </div>
                )}
            </div>

            {openDetail && selectedOrder && (
                <RepairRequestDetail data={selectedOrder} onClose={() => setOpenDetail(false)} />
            )}

            {openInvoice && selectedOrder && (
                <InvoiceCreate
                    customer={selectedOrder.customer}
                    orderId={selectedOrder.id_request}
                    onClose={() => setOpenInvoice(false)}
                    onSuccess={() => {
                        setOpenInvoice(false);
                        return fetchOrders(page);
                    }}
                />
            )}

            {openInvoiceDetail && selectedOrder && (
                <InvoiceDetailModal invoice={selectedOrder.invoices} onClose={() => setOpenInvoiceDetail(false)} />
            )}

            {openStatus && selectedOrder && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
                    <div className="bg-white p-5 rounded-xl w-80 shadow-md">
                        <h2 className="font-semibold text-lg mb-3 text-center">Cập nhật trạng thái yêu cầu</h2>

                        <select
                            className="w-full border-gray-300 outline-orange-500 border p-2 rounded mb-4"
                            onChange={(e) => setNewStatus(e.target.value ? Number(e.target.value) : null)}
                            value={newStatus ?? ''}
                            disabled={loading}
                        >
                            <option value="">-- Chọn trạng thái --</option>

                            {selectedOrder.status_code === STATUS.RECEIVED && (
                                <>
                                    <option value="7">Đang tiếp nhận</option>
                                    <option value="14">Hủy yêu cầu</option>
                                </>
                            )}

                            {selectedOrder.status_code === STATUS.INCOMPLETE && (
                                <>
                                    <option value="7">Đang tiếp nhận</option>
                                </>
                            )}

                            {selectedOrder.status_code === STATUS.RECEIVING && (
                                <>
                                    <option value="8">Hoàn thành</option>
                                    <option value="9">Chưa hoàn thành</option>
                                    <option value="14">Hủy yêu cầu</option>
                                </>
                            )}
                        </select>

                        <div className="flex justify-between">
                            <button onClick={() => setOpenStatus(false)} className="px-4 py-2 border rounded">
                                Hủy
                            </button>
                            <button disabled={loading || !newStatus} onClick={updateStatusAPI} className="px-4 py-2 bg-blue-600 text-white rounded">
                                Lưu
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <LoadingOverlay show={loading} />
        </div>
    );
}
