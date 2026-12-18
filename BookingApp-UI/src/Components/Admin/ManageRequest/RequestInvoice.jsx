import React from 'react';
import { Receipt } from 'lucide-react';
import InfoItem from './InfoItem.jsx';
import InvoiceDetailTable, { money } from './InvoiceDetailTable.jsx';
export default function RequestInvoice({ detail }) {
    const inv = detail.invoices;
    return (
        <section className="rounded-2xl border bg-white p-4">
            <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                <Receipt size={19} className="text-orange-500" /> Hóa đơn
            </h4>
            {!inv ? (
                <p className="text-sm text-slate-500">Chưa có hóa đơn</p>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <InfoItem label="Mã hóa đơn" value={inv.id_invoices} />
                        <InfoItem label="Phương thức thanh toán" value={inv.payment_method} />
                        <InfoItem
                            label="Trạng thái thanh toán"
                            value={
                                <span className={inv.name_status === 'PAID' ? 'text-emerald-600' : 'text-slate-600'}>
                                    {inv.name_status === 'PAID'
                                        ? 'Đã thanh toán'
                                        : inv.name_status === 'UNPAID'
                                          ? 'Chưa thanh toán'
                                          : inv.name_status || '—'}
                                </span>
                            }
                        />
                        <InfoItem label="Ngày thanh toán" value={inv.paid_at} />
                    </div>
                    {inv.detailInvoiceDTOS?.length > 0 && <InvoiceDetailTable detail={detail} />}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-orange-50 p-4">
                        <span className="font-medium text-slate-700">Tổng tiền</span>
                        <strong className="text-xl text-orange-600">{money(inv.total_amount)}</strong>
                    </div>
                </>
            )}
        </section>
    );
}
