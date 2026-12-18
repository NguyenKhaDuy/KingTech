import { Wallet, RefreshCw } from 'lucide-react';
export default function DebtHeader({ reload, loading }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-orange-50 p-3 text-orange-600">
                    <Wallet size={26} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Quản lý công nợ</h1>
                    <p className="text-sm text-slate-500">Theo dõi công nợ và nhắc nhở kỹ thuật viên thanh toán</p>
                </div>
            </div>
            <button
                disabled={loading}
                onClick={reload}
                className="flex items-center gap-2 rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
        </div>
    );
}
