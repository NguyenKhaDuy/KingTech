import { useState, useEffect } from 'react';
import apiClient from '../../../utils/apiClient';
import { API, errorText, dateInput, dateApi, fields } from './promotionUtils';
export default function usePromotionForm({ item, onSave, options, busy, statusLoading, statusError }) {
    const [form, setForm] = useState(() => ({
        name: item?.name || '',
        description: item?.description || '',
        discountValue: item?.discountValue ?? '',
        maxDiscount: item?.maxDiscount ?? '',
        minOrderValue: item?.minOrderValue ?? '',
        totalQuantity: item?.totalQuantity ?? '',
        startDate: dateInput(item?.startDate),
        endDate: dateInput(item?.endDate),
        promotionStatus: item?.promotionStatus || '',
        serviceIds: [
            ...new Set(
                (item?.promotionServiceDTOS || [])
                    .map((s) => s.id_service)
                    .filter((id) => id != null && id !== '')
                    .map(String),
            ),
        ],
    }));
    const [services, setServices] = useState([]),
        [serviceError, setServiceError] = useState(''),
        [serviceLoading, setServiceLoading] = useState(true),
        [serviceSearch, setServiceSearch] = useState(''),
        [validation, setValidation] = useState(''),
        [revision, retry] = useState(0);
    useEffect(() => {
        const c = new AbortController();
        (async () => {
            setServiceLoading(true);
            setServiceError('');
            try {
                const r = await apiClient.get(API.services, { signal: c.signal });
                if (c.signal.aborted) return;
                const a = r.data?.data ?? r.data;
                if (!Array.isArray(a)) throw Error('Dữ liệu dịch vụ không hợp lệ');
                setServices([
                    ...new Map(
                        a
                            .filter((s) => s.id_service != null)
                            .map((s) => [
                                String(s.id_service),
                                { id: String(s.id_service), name: s.nameService ?? s.name_service },
                            ]),
                    ).values(),
                ]);
            } catch (e) {
                if (!c.signal.aborted) {
                    setServices([]);
                    setServiceError(errorText(e));
                }
            } finally {
                if (!c.signal.aborted) setServiceLoading(false);
            }
        })();
        return () => c.abort();
    }, [revision]);
    const change = (key, value) => setForm((f) => ({ ...f, [key]: value }));
    const submit = (e) => {
        e.preventDefault();
        if (busy || statusLoading || statusError || serviceLoading || serviceError) return;
        setValidation('');
        if (
            !form.name.trim() ||
            !options.includes(form.promotionStatus) ||
            !form.startDate ||
            !form.endDate ||
            form.endDate < form.startDate
        )
            return setValidation('Vui lòng kiểm tra tên, trạng thái và thời gian áp dụng.');
        if (!form.serviceIds.length) return setValidation('Vui lòng chọn ít nhất một dịch vụ.');
        for (const [key, label, min, max] of fields) {
            const v = Number(form[key]);
            if (
                String(form[key] ?? '').trim() === '' ||
                !Number.isFinite(v) ||
                !Number.isInteger(v) ||
                v < min ||
                (max != null && v > max)
            )
                return setValidation(label + ' không hợp lệ.');
        }
        const { serviceIds, ...rest } = form;
        const payload = {
            ...rest,
            name: form.name.trim(),
            startDate: dateApi(form.startDate),
            endDate: dateApi(form.endDate),
            idServices: serviceIds,
        };
        fields.forEach(([key]) => (payload[key] = Number(form[key])));
        if (item) payload.idPromotion = item.idPromotion;
        onSave(payload);
    };
    return {
        form,
        setForm,
        services,
        serviceError,
        serviceLoading,
        serviceSearch,
        setServiceSearch,
        validation,
        change,
        submit,
        retry,
    };
}
