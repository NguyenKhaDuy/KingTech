import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';
export default function MonthlyChart({ dataMonth }) {
    const gradientId = React.useId();
    return (
        <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={dataMonth} margin={{ top: 15, right: 20, left: 0, bottom: 8 }}>
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f97316" stopOpacity={0.23} />
                        <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
                    </linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="4 4" stroke="#e2e8f0" />
                <XAxis
                    dataKey="month"
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                />
                <YAxis
                    allowDecimals={false}
                    width={48}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                />
                <Tooltip
                    contentStyle={{
                        background: '#fff',
                        border: '1px solid #e2e8f0',
                        borderRadius: 12,
                        boxShadow: '0 8px 24px #0f172a12',
                    }}
                    formatter={(v) => [Number(v).toLocaleString('vi-VN'), 'Số đơn']}
                />
                <Area
                    type="monotone"
                    dataKey="totalRequest"
                    name="Tổng đơn"
                    stroke="#f97316"
                    strokeWidth={3}
                    fill={`url(#${gradientId})`}
                    dot={{ r: 4, fill: '#fff', stroke: '#f97316', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                />
            </AreaChart>
        </ResponsiveContainer>
    );
}
