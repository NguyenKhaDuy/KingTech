import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { useToast } from '../../../Context/ToastContext';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay';
import apiClient from '../../../utils/apiClient';

export default function InvoiceCreate({
    customer,
    orderId,
    onClose,
    onSuccess,
}) {
    const [created, setCreated] = useState(false);
    const [items, setItems] = useState([
        { name: '', quantity: 1, price: 0 },
    ]);

    const [laborCost, setLaborCost] = useState(0);
    const [loading, setLoading] = useState(false);

    /* PAYMENT */
    const [paymentMethods, setPaymentMethods] = useState([]);
    const [paymentMethodId, setPaymentMethodId] = useState('');
    const [loadingMethods, setLoadingMethods] = useState(true);

    const { showToast } = useToast();

    /* LOAD PAYMENT METHODS */
    useEffect(() => {
        const controller = new AbortController();

        const fetchPaymentMethods = async () => {
            try {
                setLoadingMethods(true);

                const res = await apiClient.get('/paymentmethod/', {
                    signal: controller.signal,
                });

                const methods = Array.isArray(res.data?.data)
                    ? res.data.data
                    : [];

                if (controller.signal.aborted) return;

                setPaymentMethods(methods);

                // Tự động chọn phương thức đầu tiên
                if (methods.length > 0) {
                    setPaymentMethodId(methods[0].id_method);
                }
            } catch (error) {
                if (
                    error.code === 'ERR_CANCELED' ||
                    controller.signal.aborted
                ) {
                    return;
                }

                showToast(
                    error.response?.data?.message ||
                        'Không lấy được phương thức thanh toán',
                    'error',
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoadingMethods(false);
                }
            }
        };

        fetchPaymentMethods();

        return () => controller.abort();
    }, [showToast]);

    /* ADD MATERIAL */
    const addItem = () => {
        setItems((prev) => [
            ...prev,
            {
                name: '',
                quantity: 1,
                price: 0,
            },
        ]);
    };

    /* REMOVE MATERIAL */
    const removeItem = (index) => {
        setItems((prev) =>
            prev.filter((_, i) => i !== index),
        );
    };

    /* UPDATE MATERIAL */
    const updateItem = (index, field, value) => {
        setItems((prev) =>
            prev.map((item, i) =>
                i === index
                    ? { ...item, [field]: value }
                    : item,
            ),
        );
    };

    /* TOTAL */
    const totalMaterial = items.reduce(
        (sum, item) =>
            sum + Number(item.quantity) * Number(item.price),
        0,
    );

    const total = totalMaterial + Number(laborCost || 0);

    /* CREATE INVOICE */
    const createInvoice = async () => {
        if (loading || created || loadingMethods) return;

        if (!orderId || !customer?.id_user) {
            showToast(
                'Không tìm thấy thông tin đơn hàng hoặc khách hàng',
                'error',
            );
            return;
        }

        if (!paymentMethodId) {
            showToast(
                'Vui lòng chọn phương thức thanh toán',
                'error',
            );
            return;
        }

        /* VALIDATE MATERIALS */
        const invalidItem = items.some(
            (item) =>
                !item.name.trim() ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) <= 0 ||
                !Number.isFinite(Number(item.price)) ||
                Number(item.price) <= 0,
        );

        if (invalidItem) {
            showToast(
                'Vui lòng nhập đầy đủ thông tin vật liệu',
                'error',
            );
            return;
        }

        /* VALIDATE LABOR COST */
        const labor = Number(laborCost || 0);

        if (!Number.isFinite(labor) || labor < 0) {
            showToast('Tiền công thợ không hợp lệ', 'error');
            return;
        }

        if (!Number.isFinite(total) || total <= 0) {
            showToast(
                'Tổng tiền hóa đơn phải lớn hơn 0',
                'error',
            );
            return;
        }

        try {
            setLoading(true);

            /* MATERIAL DETAILS */
            const detailInvoiceDTOS = items.map((item) => ({
                name: item.name.trim(),
                quantity: Number(item.quantity),
                price: Number(item.price),
                total_price:
                    Number(item.quantity) * Number(item.price),
            }));

            /* LABOR COST */
            if (labor > 0) {
                detailInvoiceDTOS.push({
                    name: 'Công thợ',
                    quantity: 1,
                    price: labor,
                    total_price: labor,
                });
            }

            /* PAYLOAD */
            const payload = {
                request_id: orderId,
                customer_id: customer.id_user,
                payment_method_id: paymentMethodId,
                detailInvoiceDTOS,
            };

            /* CALL API */
            await apiClient.post(
                '/technician/invoices/',
                payload,
            );

            setCreated(true);

            showToast(
                'Tạo hóa đơn thành công!',
                'success',
            );

            /* RELOAD DATA */
            try {
                await onSuccess?.();
            } catch (error) {
                console.error(
                    'Lỗi tải lại dữ liệu:',
                    error,
                );
            }

            onClose?.();
        } catch (error) {
            console.error(
                'Lỗi tạo hóa đơn:',
                error.response?.data || error,
            );

            showToast(
                error.response?.data?.message ||
                    'Tạo hóa đơn thất bại',
                'error',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">
            <div
                className="
                    bg-white p-6 rounded-xl shadow
                    max-w-5xl w-full relative
                    max-h-[90vh] flex flex-col
                "
            >
                {/* CLOSE */}
                <button
                    type="button"
                    disabled={loading}
                    className="absolute top-3 right-3 text-gray-600 hover:text-black disabled:opacity-50"
                    onClick={onClose}
                >
                    <X size={24} />
                </button>

                {/* HEADER */}
                <h1 className="text-2xl font-semibold mb-4">
                    Tạo hóa đơn
                </h1>

                <div className="mb-4 text-lg font-medium break-all">
                    Mã đơn hàng:
                    <span className="text-orange-600 font-semibold">
                        {' '}#{orderId}
                    </span>
                </div>

                {/* BODY */}
                <div className="overflow-y-auto max-h-[70vh] pr-2">
                    {/* PAYMENT METHOD */}
                    <div className="mb-6">
                        <label className="font-semibold block mb-1">
                            Phương thức thanh toán
                        </label>

                        <select
                            value={paymentMethodId}
                            disabled={loading || loadingMethods}
                            onChange={(e) => {
                                const method = paymentMethods.find(
                                    (pm) =>
                                        String(pm.id_method) ===
                                        e.target.value,
                                );

                                setPaymentMethodId(
                                    method?.id_method ?? '',
                                );
                            }}
                            className="
                                p-4 rounded-xl border
                                border-gray-300 outline-orange-500
                                w-full disabled:bg-gray-100
                            "
                        >
                            {loadingMethods ? (
                                <option value="">
                                    Đang tải phương thức thanh toán...
                                </option>
                            ) : paymentMethods.length === 0 ? (
                                <option value="">
                                    Không có phương thức thanh toán
                                </option>
                            ) : (
                                paymentMethods.map((pm) => (
                                    <option
                                        key={pm.id_method}
                                        value={pm.id_method}
                                    >
                                        {pm.name_method}
                                        {pm.provider
                                            ? ` - ${pm.provider}`
                                            : ''}
                                    </option>
                                ))
                            )}
                        </select>
                    </div>

                    {/* HEADER ROW */}
                    <div className="grid grid-cols-12 gap-4 font-semibold text-gray-700 mb-2">
                        <div className="col-span-5">
                            Tên vật liệu
                        </div>

                        <div className="col-span-2">
                            Số lượng
                        </div>

                        <div className="col-span-3">
                            Giá
                        </div>

                        <div className="col-span-2">
                            Xóa
                        </div>
                    </div>

                    {/* MATERIALS */}
                    <div
                        className={`
                            ${
                                items.length >= 2
                                    ? 'max-h-32 overflow-y-auto'
                                    : ''
                            }
                            pr-2 mb-4
                        `}
                    >
                        {items.map((item, i) => (
                            <div
                                key={i}
                                className="grid grid-cols-12 gap-4 mb-3 items-center"
                            >
                                {/* MATERIAL NAME */}
                                <input
                                    className="
                                        col-span-5 p-4 rounded-xl
                                        border border-gray-300
                                        outline-orange-500
                                        min-w-0
                                        disabled:bg-gray-100
                                    "
                                    placeholder="VD: Ốc vít, dây điện..."
                                    value={item.name}
                                    disabled={loading}
                                    onChange={(e) =>
                                        updateItem(
                                            i,
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                />

                                {/* QUANTITY */}
                                <input
                                    type="number"
                                    min={1}
                                    step={1}
                                    disabled={loading}
                                    className="
                                        col-span-2 p-4 rounded-xl
                                        border border-gray-300
                                        outline-orange-500
                                        min-w-0
                                        disabled:bg-gray-100
                                    "
                                    value={item.quantity}
                                    onChange={(e) =>
                                        updateItem(
                                            i,
                                            'quantity',
                                            Number(e.target.value),
                                        )
                                    }
                                />

                                {/* PRICE */}
                                <input
                                    type="number"
                                    min={0}
                                    disabled={loading}
                                    className="
                                        col-span-3 p-4 rounded-xl
                                        border border-gray-300
                                        outline-orange-500
                                        min-w-0
                                        disabled:bg-gray-100
                                    "
                                    value={item.price}
                                    onChange={(e) =>
                                        updateItem(
                                            i,
                                            'price',
                                            Number(e.target.value),
                                        )
                                    }
                                />

                                {/* REMOVE ITEM */}
                                <button
                                    type="button"
                                    disabled={loading}
                                    aria-label="Xóa vật liệu"
                                    className="
                                        col-span-2 text-red-500
                                        hover:text-red-600
                                        flex items-center
                                        disabled:opacity-50
                                    "
                                    onClick={() => removeItem(i)}
                                >
                                    <Trash2 />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* ADD MATERIAL */}
                    <button
                        type="button"
                        disabled={loading}
                        onClick={addItem}
                        className="
                            flex items-center gap-2
                            bg-gray-100 hover:bg-gray-200
                            px-4 py-2 rounded-lg mt-2 mb-6
                            disabled:opacity-50
                        "
                    >
                        <Plus size={18} />
                        Thêm vật liệu
                    </button>

                    {/* LABOR COST */}
                    <div className="mt-4 mb-6">
                        <label className="font-semibold block mb-1">
                            Tiền công thợ
                        </label>

                        <input
                            type="number"
                            min={0}
                            disabled={loading}
                            className="
                                p-4 rounded-xl border
                                border-gray-300
                                outline-orange-500 w-full
                                disabled:bg-gray-100
                            "
                            value={laborCost}
                            onChange={(e) =>
                                setLaborCost(e.target.value)
                            }
                            placeholder="Nhập tiền công"
                        />
                    </div>

                    {/* TOTAL */}
                    <div className="text-xl font-semibold flex justify-between border-t pt-4 mb-4">
                        <span>Tổng tiền:</span>

                        <span className="text-orange-600">
                            {total.toLocaleString('vi-VN')} đ
                        </span>
                    </div>
                </div>

                {/* FOOTER */}
                <button
                    type="button"
                    disabled={
                        loading ||
                        created ||
                        loadingMethods ||
                        !paymentMethodId
                    }
                    onClick={createInvoice}
                    className={`
                        p-3 rounded font-semibold
                        w-full mt-2 text-white transition
                        ${
                            created
                                ? 'bg-green-600'
                                : 'bg-orange-500 hover:bg-orange-600'
                        }
                        disabled:opacity-60
                        disabled:cursor-not-allowed
                    `}
                >
                    {created
                        ? 'Đã tạo hóa đơn'
                        : loading
                          ? 'Đang tạo...'
                          : 'Tạo hóa đơn'}
                </button>
            </div>

            <LoadingOverlay show={loading} />
        </div>
    );
}