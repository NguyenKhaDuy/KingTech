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
import DeleteVoucherModal from './DeleteVoucherModal';
import { btn } from './voucherUtils';
export default function ManageVoucher() {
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
                            delete: 'Xác nhận xóa',
                        }[modal.type]
                    }
                    subtitle="Quản lý ưu đãi KingTech"
                    close={s.close}
                    busy={s.busy}
                    compact={modal.type === 'delete'}
                >
                    {modal.type === 'detail' ? (
                        <Detail item={modal.item} close={s.close} />
                    ) : modal.type === 'send' ? (
                        <SendForm {...s} item={modal.item} />
                    ) : modal.type === 'delete' ? (
                        <DeleteVoucherModal {...s} />
                    ) : (
                        <VoucherForm {...s} item={modal.item} />
                    )}
                </Modal>
            )}
        </main>
    );
}
