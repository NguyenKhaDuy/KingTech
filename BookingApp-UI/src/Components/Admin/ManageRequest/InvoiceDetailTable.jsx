import React from 'react';
export const money = (v) =>
    v == null || v === '' || !Number.isFinite(Number(v)) ? '—' : `${Number(v).toLocaleString('vi-VN')} ₫`;
export default function InvoiceDetailTable({ detail }) {
    const rows = detail.invoices?.detailInvoiceDTOS;
    return (
        <div className="mt-4 overflow-x-auto rounded-xl border">
            <table className="w-full min-w-[480px] text-sm">
                <thead className="bg-slate-50 text-slate-500">
                    <tr>
                        {['Tên mặt hàng', 'SL', 'Đơn giá', 'Thành tiền'].map((x, i) => (
                            <th
                                key={x}
                                className={`p-3 ${i === 0 ? 'text-left' : i === 1 ? 'text-center' : 'text-right'}`}
                            >
                                {x}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {(Array.isArray(rows) ? rows : []).map((d, i) => (
                        <tr key={i} className="border-t">
                            <td className="p-3">{d.name || '—'}</td>
                            <td className="p-3 text-center">{d.quantity ?? '—'}</td>
                            <td className="p-3 text-right">{money(d.price)}</td>
                            <td className="p-3 text-right font-semibold">{money(d.total_price)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
