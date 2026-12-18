import { useState, useEffect } from 'react';
import { allPromotions, err } from './voucherUtils';
export default function useVoucherForm({ item, save, statusOptions, statusLoading, statusError, busy }) {
    const [form, setForm] = useState({
        code: item?.code || '',
        maxUsage: item?.maxUsage ?? 1,
        usedCount: item?.usedCount ?? 0,
        promotionId: item?.idPromotion || '',
        status: item?.status || '',
    });
    const [promotions, setPromotions] = useState([]),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(''),
        [validation, setValidation] = useState(''),
        [attempt, retry] = useState(0);
    useEffect(() => {
        const c = new AbortController();
        setLoading(true);
        setError('');
        allPromotions(c.signal)
            .then((a) => {
                if (!c.signal.aborted) setPromotions(a);
            })
            .catch((e) => {
                if (!c.signal.aborted) setError(err(e));
            })
            .finally(() => {
                if (!c.signal.aborted) setLoading(false);
            });
        return () => c.abort();
    }, [attempt]);
    const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));
    const selected = promotions.find((p) => String(p.idPromotion) === String(form.promotionId));
    const submit = (e) => {
        e.preventDefault();
        setValidation('');
        if (busy || loading || error || statusLoading || statusError) return;
        const max = Number(form.maxUsage),
            used = Number(form.usedCount);
        if (
            !form.code.trim() ||
            !form.promotionId ||
            !statusOptions.includes(form.status) ||
            String(form.maxUsage).trim() === '' ||
            String(form.usedCount).trim() === '' ||
            !Number.isSafeInteger(max) ||
            !Number.isSafeInteger(used) ||
            max < 1 ||
            used < 0 ||
            used > max
        ) {
            setValidation('Kiểm tra mã, chương trình, trạng thái và số lượt sử dụng.');
            return;
        }
        save({
            ...form,
            code: form.code.trim(),
            maxUsage: max,
            usedCount: used,
            ...(item ? { idVoucher: item.idVoucher } : {}),
        });
    };
    return { form, promotions, loading, error, validation, change, selected, submit, retry };
}
