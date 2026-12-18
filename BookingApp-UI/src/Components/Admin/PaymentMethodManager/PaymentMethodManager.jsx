import React from 'react';
import usePaymentMethodManager from './usePaymentMethodManager';
import PaymentMethodHeader from './PaymentMethodHeader';
import PaymentMethodTable from './PaymentMethodTable';
import PaymentMethodPagination from './PaymentMethodPagination';
import PaymentMethodFormModal from './PaymentMethodFormModal';
import DeletePaymentMethodModal from './DeletePaymentMethodModal';
import { CreditCard, Image, Layers } from 'lucide-react';
export default function PaymentMethodManager() {
    const s = usePaymentMethodManager();
    return (
        <div className="min-h-screen space-y-5 bg-slate-50 p-4 md:p-6">
            <PaymentMethodHeader {...s} />
            <div className="grid gap-4 sm:grid-cols-3">
                {[
                    { label: 'Phương thức trên trang', value: s.methods.length, Icon: CreditCard },
                    { label: 'Có biểu tượng', value: s.methods.filter((x) => x.iconBase64).length, Icon: Image },
                    { label: 'Tổng số trang', value: s.totalPages, Icon: Layers },
                ].map(({ label, value, Icon }) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5">
                        <Icon className="mb-3 h-10 w-10 rounded-xl bg-orange-50 p-2 text-orange-500" />
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-2 text-3xl font-bold text-slate-800">{s.loading || s.error ? '—' : value}</p>
                    </div>
                ))}
            </div>
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <PaymentMethodTable {...s} />
                <PaymentMethodPagination {...s} />
            </section>
            {s.modalOpen && <PaymentMethodFormModal {...s} />} {s.confirmOpen && <DeletePaymentMethodModal {...s} />}
        </div>
    );
}
