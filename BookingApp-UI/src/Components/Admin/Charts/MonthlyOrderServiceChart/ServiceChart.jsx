import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, LabelList } from 'recharts';
export default function ServiceChart({ dataService }) {
    return (
        <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={dataService} margin={{ top: 10, right: 55, left: 0, bottom: 10 }}>
                <CartesianGrid horizontal={false} strokeDasharray="4 4" stroke="#e2e8f0" />
                <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                />
                <YAxis
                    dataKey="serviceName"
                    type="category"
                    width={145}
                    tick={{ fill: '#475569', fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                    interval={0}
                />
                <Tooltip
                    cursor={{ fill: '#fff7ed' }}
                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12 }}
                    formatter={(v) => [Number(v).toLocaleString('vi-VN'), 'Số yêu cầu']}
                />
                <Bar dataKey="totalRequest" name="Số yêu cầu" fill="#f97316" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    <LabelList
                        dataKey="totalRequest"
                        position="right"
                        style={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                    />
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
}
