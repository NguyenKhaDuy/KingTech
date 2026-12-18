import LoadingOverlay from '../../../../Layouts/LoadingOverLay/LoadingOverlay';
import AddTechnicianModal from '../../AddTechnicianModal/AddTechnicianModal.jsx';
import useAdminTechnicians from './useAdminTechnicians.js';
import TechnicianHeader from './TechnicianHeader.jsx';
import TechnicianStats from './TechnicianStats.jsx';
import TechnicianToolbar from './TechnicianToolbar.jsx';
import TechnicianTable from './TechnicianTable.jsx';
import TechnicianPagination from './TechnicianPagination.jsx';
import DetailModal from './DetailModal.jsx';
import UpdateStatusModal from './UpdateStatusModal.jsx';
import DeleteModal from './DeleteModal.jsx';
export default function AdminTechnicians() {
    const state = useAdminTechnicians();
    return (
        <div className="min-h-screen w-full min-w-0 max-w-full bg-slate-50 p-4 md:p-6">
            <TechnicianHeader {...state} />
            <TechnicianStats {...state} />
            <div className="min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <TechnicianToolbar {...state} />
                <TechnicianTable {...state} />
                <TechnicianPagination {...state} />
            </div>
            <LoadingOverlay show={state.loading} />
            {state.showDetail && <DetailModal {...state} />}
            <AddTechnicianModal
                staffId={state.staffId}
                show={state.showAddModal}
                onClose={() => state.setShowAddModal(false)}
                onSuccess={() => {
                    state.setShowAddModal(false);
                    state.fetchTechnicians(state.currentPage);
                }}
            />
            {state.statusTarget && <UpdateStatusModal {...state} />}
            {state.showDeleteModal && <DeleteModal {...state} />}
        </div>
    );
}
