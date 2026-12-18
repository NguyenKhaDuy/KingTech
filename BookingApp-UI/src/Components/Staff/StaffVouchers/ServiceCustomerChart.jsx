import React from 'react';
import { BarChart3, RefreshCw, Loader2 } from 'lucide-react';
import { request, base, list, err, input, btn } from './voucherUtils';
export default function ServiceCustomerChart({ revision }) {
    const [month, setMonth] = React.useState(new Date().getMonth() + 1),
        [rows, setRows] = React.useState([]),
        [loading, setLoading] = React.useState(true),
        [error, setError] = React.useState(''),
        [retry, setRetry] = React.useState(0);
    React.useEffect(() => {
        const c = new AbortController();
        setLoading(true);
        setError('');
        setRows([]);
        request
            .get(`${base}/statistic/service/customer`, { params: { month }, signal: c.signal })
            .then((r) => {
                const a = list(r)
                    .map((s) => ({ ...s, customerNumber: Math.max(0, Number(s.customerNumber) || 0) }))
                    .sort((a, b) => b.customerNumber - a.customerNumber);
                if (!c.signal.aborted) setRows(a);
            })
            .catch((e) => {
                if (!c.signal.aborted) setError(err(e));
            })
            .finally(() => {
                if (!c.signal.aborted) setLoading(false);
            });
        return () => c.abort();
    }, [month, revision, retry]);
    const max = rows[0]?.customerNumber || 0,
        total = rows.reduce((a, s) => a + s.customerNumber, 0),
        fmt = (n) => n.toLocaleString('vi-VN');
    return (
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <BarChart3 size={24} />
                    </div>
                    <div>
                        <h2 className="font-bold">Thống kê khách hàng theo dịch vụ</h2>
                        <p className="text-xs text-slate-500">Số khách hàng sử dụng từng dịch vụ</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <select
                        aria-label="Khoảng tháng thống kê"
                        className={`${input} w-auto`}
                        value={month}
                        onChange={(e) => setMonth(Number(e.target.value))}
                    >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                            <option key={m} value={m}>
                                {m} tháng
                            </option>
                        ))}
                    </select>
                    <button
                        className={btn}
                        disabled={loading}
                        onClick={() => setRetry((n) => n + 1)}
                        aria-label="Làm mới thống kê"
                    >
                        <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>
            {loading ? (
                <div className="flex justify-center gap-2 py-12 text-sm text-slate-500">
                    <Loader2 size={20} className="animate-spin" />
                    Đang tải thống kê...
                </div>
            ) : error ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-red-700">
                    {error}
                    <button className={btn} onClick={() => setRetry((n) => n + 1)}>
                        Thử lại
                    </button>
                </div>
            ) : !rows.length ? (
                <p className="py-12 text-center text-sm text-slate-500">Không có dữ liệu thống kê.</p>
            ) : (
                <>
                    <div className="mb-6 grid gap-3 sm:grid-cols-3">
                        {[
                            ['Tổng theo dịch vụ', total],
                            ['Số dịch vụ', rows.length],
                            ['Số khách cao nhất', max],
                        ].map(([l, n]) => (
                            <div key={l} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                                <p className="text-xs text-slate-500">{l}</p>
                                <p className="mt-1 text-2xl font-bold text-orange-600">{fmt(n)}</p>
                            </div>
                        ))}
                    </div>
                    <div className="max-h-96 space-y-4 overflow-y-auto pr-2">
                        {rows.map((s, i) => (
                            <div key={s.idService ?? i}>
                                <div className="mb-2 flex justify-between gap-3 text-sm">
                                    <span className="break-words font-medium">{s.nameService || s.idService}</span>
                                    <strong className="shrink-0 text-orange-600">{fmt(s.customerNumber)} khách</strong>
                                </div>
                                <div className="h-5 overflow-hidden rounded-lg bg-slate-100">
                                    <div
                                        className="h-full rounded-lg bg-orange-500"
                                        style={{ width: `${max ? (s.customerNumber / max) * 100 : 0}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                    <p className="mt-4 text-xs text-slate-500">
                        Tổng theo dịch vụ có thể tính trùng khách hàng sử dụng nhiều dịch vụ.
                    </p>
                </>
            )}
        </section>
    );
}
