import AddTechnicianModal from '../../Admin/AddTechnicianModal/AddTechnicianModal.jsx';
import useStaffTechnicians from './useStaffTechnicians';
import TechnicianHeader from './TechnicianHeader';
import TechnicianStats from './TechnicianStats';
import TechnicianToolbar from './TechnicianToolbar';
import TechnicianTable from './TechnicianTable';
import TechnicianPagination from './TechnicianPagination';
import TechnicianDetailModal from './TechnicianDetailModal';
export default function StaffTechnicians() {
    const state = useStaffTechnicians();
    return (
        <div className="min-h-full w-full min-w-0 bg-slate-50 p-4 sm:p-6">
            <TechnicianHeader {...state} />
            <TechnicianStats {...state} />
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <TechnicianToolbar {...state} />
                {state.error ? (
                    <div role="alert" className="m-4 rounded-xl bg-red-50 p-4 text-sm text-red-600">
                        {state.error}{' '}
                        <button
                            onClick={() => state.fetchTechnicians(state.currentPage)}
                            className="font-semibold underline"
                        >
                            Thử lại
                        </button>
                    </div>
                ) : (
                    <TechnicianTable {...state} />
                )}
                <TechnicianPagination {...state} />
            </section>
            {state.showDetail && <TechnicianDetailModal {...state} />}
            <AddTechnicianModal
                staffId={state.staffId}
                show={state.showAddModal}
                onClose={() => state.setShowAddModal(false)}
                onSuccess={() => {
                    state.setShowAddModal(false);
                    state.fetchTechnicians(state.currentPage);
                }}
            />
        </div>
    );
}
