import { useState, useEffect } from 'react';
import { request, base, API_BASE_URL, list, err } from './voucherUtils';
export default function useSendVoucherForm({ item, save, busy }) {
    const [types, setTypes] = useState([]),
        [services, setServices] = useState([]),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(''),
        [validation, setValidation] = useState(''),
        [attempt, retry] = useState(0),
        [form, setForm] = useState({
            sendVoucherType: '',
            serviceId: '',
            minValueInvoice: '',
            usageLimit: '',
            expiresAt: '',
            month: '',
        });
    useEffect(() => {
        const c = new AbortController();
        setLoading(true);
        setError('');
        Promise.all([
            request.get(`${base}/type-send-voucher/`, { signal: c.signal }),
            request.get(`/service/all/`, { signal: c.signal }),
        ])
            .then(([a, b]) => {
                const t = list(a);
                if (!t.length || !t.every((x) => typeof x === 'string')) throw new Error('Loại gửi không hợp lệ');
                if (!c.signal.aborted) {
                    setTypes([...new Set(t)]);
                    setServices(list(b));
                }
            })
            .catch((e) => {
                if (!c.signal.aborted) setError(err(e));
            })
            .finally(() => {
                if (!c.signal.aborted) setLoading(false);
            });
        return () => c.abort();
    }, [attempt]);
    const isServiceCustomer = form.sendVoucherType.toUpperCase() === 'SERVICE_CUSTOMERS';
    const change = (k, v) =>
        setForm((f) => ({
            ...f,
            [k]: v,
            ...(k === 'sendVoucherType' && v.toUpperCase() !== 'SERVICE_CUSTOMERS'
                ? { serviceId: '', month: '', minValueInvoice: '' }
                : {}),
        }));
    const submit = (e) => {
        e.preventDefault();
        setValidation('');
        if (busy || loading || error) return;
        if (!types.includes(form.sendVoucherType) || item.idVoucher == null) {
            setValidation('Chọn hình thức gửi hợp lệ.');
            return;
        }
        const payload = { voucherId: item.idVoucher, sendVoucherType: form.sendVoucherType };
        for (const [k, min] of [
            ['usageLimit', 1],
            ...(isServiceCustomer
                ? [
                      ['month', 1],
                      ['minValueInvoice', 0],
                  ]
                : []),
        ]) {
            if (form[k] === '') continue;
            const n = Number(form[k]);
            if (!Number.isSafeInteger(n) || n < min) {
                setValidation('Điều kiện phân phối không hợp lệ.');
                return;
            }
            payload[k] = n;
        }
        if (isServiceCustomer && form.serviceId) payload.serviceId = form.serviceId;
        if (form.expiresAt) payload.expiresAt = form.expiresAt.length === 16 ? form.expiresAt + ':00' : form.expiresAt;
        save(payload);
    };
    return { types, services, loading, error, validation, form, isServiceCustomer, change, submit, retry };
}
