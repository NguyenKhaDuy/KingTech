import React from 'react';
import useManageVoucher from './useManageVoucher';
import VoucherHeader from './VoucherHeader';
import VoucherStats from './VoucherStats';
import VoucherToolbar from './VoucherToolbar';
import VoucherTable from './VoucherTable';
import VoucherPagination from './VoucherPagination';
import ServiceCustomerChart from './ServiceCustomerChart';
import Modal from './VoucherModal';
import Detail from './VoucherDetail';
import SendForm from './SendVoucherForm';
import VoucherForm from './VoucherForm';
import { btn } from './voucherUtils';
export default function StaffVoucher() {
    const s = useManageVoucher();
    const { modal, statusError, refresh } = s;
    return (
        <main className="min-h-screen min-w-0 bg-slate-50 p-4 text-slate-800 md:p-6">
            <VoucherHeader {...s} />
            <VoucherStats {...s} />
            {statusError && (
                <div
                    role="alert"
                    className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
                >
                    {statusError}
                    <button className={btn} onClick={() => refresh((n) => n + 1)}>
                        Thử lại
                    </button>
                </div>
            )}
            <ServiceCustomerChart revision={s.revision} />
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <VoucherToolbar {...s} />
                <VoucherTable {...s} />
                <VoucherPagination {...s} />
            </section>
            {modal && (
                <Modal
                    title={
                        {
                            add: 'Tạo voucher',
                            edit: 'Cập nhật voucher',
                            detail: 'Chi tiết voucher',
                            send: 'Phân phối voucher',
                        }[modal.type]
                    }
                    subtitle="Quản lý ưu đãi KingTech"
                    close={s.close}
                    busy={s.busy}
                >
                    {modal.type === 'detail' ? (
                        <Detail item={modal.item} close={s.close} />
                    ) : modal.type === 'send' ? (
                        <SendForm {...s} item={modal.item} />
                    ) : (
                        <VoucherForm {...s} item={modal.item} />
                    )}
                </Modal>
            )}
        </main>
    );
}
