import React from 'react';
import { TicketPercent, RefreshCw, Plus } from 'lucide-react';
import { btn, primary } from './voucherUtils';
export default function VoucherHeader({ loading, refresh, open }) {
    return (
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <TicketPercent size={26} />
                </div>
                <div>
                    <p className="text-xs font-semibold text-orange-600">KINGTECH / NHÂN VIÊN</p>
                    <h1 className="text-2xl font-bold">Quản lý voucher</h1>
                    <p className="text-sm text-slate-500">Quản lý mã giảm giá và phân phối ưu đãi</p>
                </div>
            </div>
            <div className="flex gap-2">
                <button className={btn} disabled={loading} onClick={() => refresh((n) => n + 1)}>
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
                </button>
                <button className={primary} onClick={() => open('add')}>
                    <Plus size={18} /> Tạo voucher
                </button>
            </div>
        </header>
    );
}
