import { Wallet } from 'lucide-react';
import { money, display } from './technicianUtils.js';
import Section from './Section.jsx';

export default function DetailWallet({ data, wallet, banks }) {
    return (
        <Section title="Công nợ và ví KingTech Pay" icon={Wallet}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <div className="text-sm text-orange-700">Công nợ kỹ thuật viên</div>
                    <div className="mt-1 text-xl font-bold text-orange-700">{money(data.technician_debt)}</div>
                </div>
                <div className="rounded-xl border bg-slate-50 p-4">
                    <div className="text-sm text-slate-600">Số dư ví</div>
                    <div className="mt-1 text-xl font-bold text-slate-800">
                        {wallet ? money(wallet.balance) : 'Chưa có thông tin ví'}
                    </div>
                </div>
            </div>
            {wallet && (
                <div className="mt-3 space-y-2 rounded-xl border p-4 text-sm">
                    <p>
                        <b>Mã ví:</b> <span className="break-all">{display(wallet.idWallet)}</span>
                    </p>
                    <p>
                        <b>Chủ ví:</b> {display(wallet.technician_name)}
                    </p>
                    <p>
                        <b>Ngân hàng liên kết:</b>
                    </p>
                    {banks.length ? (
                        banks.map((bank, i) => (
                            <div key={i} className="rounded bg-slate-50 p-2">
                                {display(bank.bank_name || bank.bank_code)} —{' '}
                                {display(bank.account_no || bank.account_number)}
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-500">Chưa liên kết ngân hàng</p>
                    )}
                </div>
            )}
        </Section>
    );
}
