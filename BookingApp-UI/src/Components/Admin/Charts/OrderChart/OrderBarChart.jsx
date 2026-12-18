import { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, LabelList } from 'recharts';
import { LoaderCircle, ChartColumn, AlertCircle } from 'lucide-react';
import { formatNumber } from './orderChartUtils.js';
export default function OrderBarChart({ loading, loadingStatus, statusId, data, error, statusError, reload }) {
    const message = statusError || error;
    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="font-bold text-slate-800">Biểu đồ số lượng yêu cầu</h3>
            <p className="mb-5 mt-1 text-xs text-slate-500">Tổng số yêu cầu trong khoảng thời gian đã chọn</p>
            <div className="h-[340px] w-full min-w-0">
                {loading || loadingStatus ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-sm text-slate-500">
                        <LoaderCircle className="animate-spin text-orange-500" />
                        Đang tải dữ liệu...
                    </div>
                ) : message ? (
                    <div
                        role="alert"
                        className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm text-red-600"
                    >
                        <AlertCircle />
                        {message}
                        <button
                            onClick={reload}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-slate-600"
                        >
                            Thử lại
                        </button>
                    </div>
                ) : !statusId || !data.length ? (
                    <div className="flex h-full flex-col items-center justify-center gap-3 text-sm text-slate-400">
                        <ChartColumn size={36} />
                        Chưa có dữ liệu
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 28, right: 20, left: 0, bottom: 12 }}>
                            <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e2e8f0" />
                            <XAxis
                                dataKey="label"
                                tick={{ fill: '#64748b', fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <YAxis
                                allowDecimals={false}
                                tick={{ fill: '#64748b', fontSize: 12 }}
                                axisLine={false}
                                tickLine={false}
                                domain={[0, (max) => Math.max(1, Math.ceil(max * 1.2))]}
                            />
                            <Tooltip
                                cursor={{ fill: '#fff7ed' }}
                                contentStyle={{
                                    background: '#fff',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 12,
                                    boxShadow: '0 4px 16px #0f172a12',
                                }}
                                formatter={(v) => [formatNumber(v), 'Số yêu cầu']}
                            />
                            <Bar
                                dataKey="orders"
                                name="Số yêu cầu"
                                fill="#F97316"
                                radius={[8, 8, 0, 0]}
                                maxBarSize={100}
                            >
                                <LabelList
                                    dataKey="orders"
                                    position="top"
                                    formatter={formatNumber}
                                    style={{ fill: '#334155', fontWeight: 600, fontSize: 13 }}
                                />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </div>
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                <span className="h-2.5 w-2.5 rounded-sm bg-orange-500" />
                Số lượng yêu cầu
            </div>
        </section>
    );
}
