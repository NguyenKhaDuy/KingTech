import { useState, useEffect, useRef, useContext } from 'react';
import { UserContext } from '../../../Context/UserContext';
import { useToast } from '../../../Context/ToastContext';
import { request, base, list, err, statuses } from './voucherUtils';
export default function useManageVoucher() {
    const { showToast } = useToast();
    const { user } = useContext(UserContext) || {};
    let storedUser = {};
    try { storedUser = JSON.parse(localStorage.getItem('user') || '{}') || {}; } catch {}
    const staffId = user?.id_user || user?.idUser || storedUser.id_user || storedUser.idUser || '';
    const staffName = user?.full_name || user?.fullName || storedUser.full_name || storedUser.fullName || '';
    const lock = useRef(false);
    const [items, setItems] = useState([]),
        [page, setPage] = useState(1),
        [pages, setPages] = useState(0),
        [revision, refresh] = useState(0),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(''),
        [search, setSearch] = useState(''),
        [filter, setFilter] = useState('ALL'),
        [modal, setModal] = useState(null),
        [busy, setBusy] = useState(false),
        [statusOptions, setStatusOptions] = useState([]),
        [statusLoading, setStatusLoading] = useState(true),
        [statusError, setStatusError] = useState('');
    useEffect(() => {
        const c = new AbortController();
        setLoading(true);
        setError('');
        request
            .get(`${base}/voucher`, { params: { pageNo: page }, signal: c.signal })
            .then((r) => {
                if (c.signal.aborted) return;
                setItems(list(r));
                const n = Math.max(0, Number(r.data.total_page) || 0);
                setPages(n);
                if (page > Math.max(1, n)) setPage(Math.max(1, n));
            })
            .catch((e) => {
                if (!c.signal.aborted) {
                    setError(err(e));
                    setItems([]);
                    setPages(0);
                }
            })
            .finally(() => {
                if (!c.signal.aborted) setLoading(false);
            });
        return () => c.abort();
    }, [page, revision]);
    useEffect(() => {
        const c = new AbortController();
        setStatusLoading(true);
        setStatusError('');
        request
            .get(`${base}/status/voucher`, { signal: c.signal })
            .then((r) => {
                const a = list(r);
                if (!a.length || !a.every((x) => typeof x === 'string'))
                    throw new Error('Danh sách trạng thái không hợp lệ');
                if (!c.signal.aborted) {
                    setStatusOptions([...new Set(a)]);
                    setFilter((f) => (f === 'ALL' || a.includes(f) ? f : 'ALL'));
                }
            })
            .catch((e) => {
                if (!c.signal.aborted) {
                    setStatusError(err(e));
                    setStatusOptions([]);
                    setFilter('ALL');
                }
            })
            .finally(() => {
                if (!c.signal.aborted) setStatusLoading(false);
            });
        return () => c.abort();
    }, [revision]);
    const open = (type, item) => {
        if (!lock.current) setModal({ type, item });
    };
    const close = () => {
        if (!lock.current) setModal(null);
    };
    const save = async (payload) => {
        if (lock.current || !modal) return;
        if (['add', 'edit'].includes(modal.type)) {
            if (!staffId) { showToast('Không tìm thấy ID nhân viên đăng nhập', 'error'); return; }
            payload = { ...payload, id_user: String(staffId) };
        }
        lock.current = true;
        setBusy(true);
        try {
            switch (modal.type) {
                case 'add':
                    await request.post(`${base}/voucher`, payload);
                    break;
                case 'edit':
                    await request.put(`${base}/voucher`, payload);
                    break;
                case 'send':
                    await request.post(`${base}/send/voucher`, payload);
                    break;
                case 'delete':
                    if (modal.item?.idVoucher == null) throw new Error('Thiếu ID voucher');
                    await request.delete(`${base}/voucher/id=${encodeURIComponent(modal.item.idVoucher)}`);
                    break;
                default:
                    throw new Error('Thao tác không hợp lệ');
            }
            showToast(
                {
                    add: 'Tạo voucher thành công',
                    edit: 'Cập nhật thành công',
                    send: 'Gửi voucher thành công',
                    delete: 'Xóa voucher thành công',
                }[modal.type],
                'success',
            );
            setModal(null);
            if (modal.type === 'delete' && items.length === 1 && page > 1) setPage((p) => p - 1);
            refresh((n) => n + 1);
        } catch (e) {
            showToast(err(e), 'error');
        } finally {
            lock.current = false;
            setBusy(false);
        }
    };
    const filtered = items.filter(
        (v) =>
            (filter === 'ALL' || v.status === filter) &&
            [v.code, v.name, v.idVoucher, v.staffName, v.idStaff].some((s) =>
                String(s ?? '')
                    .toLowerCase()
                    .includes(search.trim().toLowerCase()),
            ),
    );
    const stats = [
        ['Voucher trên trang', items.length, 'slate'],
        ...statusOptions.map((k) => [
            statuses[k]?.[0] || k,
            items.filter((v) => v.status === k).length,
            statuses[k]?.[1] || 'slate',
        ]),
    ];
    return {
        staffId,
        staffName,
        items,
        page,
        setPage,
        pages,
        revision,
        refresh,
        loading,
        error,
        search,
        setSearch,
        filter,
        setFilter,
        modal,
        busy,
        statusOptions,
        statusLoading,
        statusError,
        open,
        close,
        save,
        filtered,
        stats,
    };
}
