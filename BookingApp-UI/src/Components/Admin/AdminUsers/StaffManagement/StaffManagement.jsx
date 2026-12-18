import {
    Loader2
} from 'lucide-react';
import StaffHeader from "./StaffHeader";
import StaffToolbar from "./StaffToolbar";
import StaffStats from "./StaffStats";
import StaffTable from "./StaffTable";
import Pagination from "./Pagination";
import StaffFormModal from "./StaffFormModal";
import StaffDetailModal from "./StaffDetailModal";
import StaffConfirmModal from "./StaffConfirmModal";
import useStaffManagement from "./useStaffManagement";
export default function StaffManagement() {
const state = useStaffManagement();
const {staffs, statuses, staffStatuses, page, setPage, totalPages, loading, detailLoading, deleting, modal, setModal, selectedStaff, setSelectedStaff, loadError, notify, closeModal, fetchStaffs, handleOpenDetail, handleDelete, handleSuccess, filteredStaffs} = state;
    return (
        <div className="min-h-screen w-full min-w-0 max-w-full bg-slate-50 p-3 font-sans md:p-5">
            {/* HEADER */}

            <StaffHeader setModal={setModal} />

            {/* THỐNG KÊ */}

            <StaffStats staffs={staffs} totalPages={totalPages} />

            {/* DANH SÁCH */}

            <div className="mt-5 w-full min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <StaffToolbar {...state} />

                {loadError && (
                    <div className="m-5 flex items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
                        <span>{loadError}</span>

                        <button onClick={() => fetchStaffs(page)} className="font-semibold underline">
                            Thử lại
                        </button>
                    </div>
                )}

                {detailLoading && (
                    <div className="flex items-center gap-2 bg-orange-50 px-5 py-3 text-sm text-orange-600">
                        <Loader2 size={16} className="animate-spin" />
                        Đang tải thông tin nhân viên...
                    </div>
                )}

                <StaffTable
                    staffs={filteredStaffs}
                    staffStatuses={staffStatuses}
                    loading={loading}
                    detailLoading={detailLoading}
                    onView={(staff) => handleOpenDetail(staff, 'detail')}
                    onEdit={(staff) => handleOpenDetail(staff, 'edit')}
                    onDelete={(staff) => {
                        setSelectedStaff(staff);
                        setModal('delete');
                    }}
                />

                {/* FOOTER */}

                <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 bg-white px-5 py-4 sm:flex-row">
                    <p className="text-sm text-slate-500">
                        Hiển thị
                        <span className="mx-1 font-bold text-slate-800">{filteredStaffs.length}</span>
                        nhân viên · Trang {totalPages ? page : 0}/{totalPages}
                    </p>

                    <Pagination page={page} totalPages={totalPages} loading={loading} onChange={setPage} />
                </div>
            </div>

            {/* MODAL THÊM VÀ SỬA */}

            {(modal === 'add' || modal === 'edit') && (
                <StaffFormModal
                    mode={modal}
                    staff={selectedStaff}
                    statuses={statuses}
                    staffStatuses={staffStatuses}
                    onClose={closeModal}
                    onSuccess={handleSuccess}
                    notify={notify}
                />
            )}

            {/* MODAL CHI TIẾT */}

            {modal === 'detail' && selectedStaff && (
                <StaffDetailModal
                    staff={selectedStaff}
                    staffStatuses={staffStatuses}
                    onClose={closeModal}
                    onEdit={(staff) => {
                        setSelectedStaff(staff);
                        setModal('edit');
                    }}
                />
            )}

            {/* MODAL XÓA */}

            {modal === 'delete' && selectedStaff && (
                <StaffConfirmModal
                    staff={selectedStaff}
                    loading={deleting}
                    onClose={closeModal}
                    onConfirm={handleDelete}
                />
            )}
        </div>
    );
}
