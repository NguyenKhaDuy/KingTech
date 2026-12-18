import useManageDebt from './useManageDebt';
import DebtHeader from './DebtHeader';
import DebtStats from './DebtStats';
import DebtTable from './DebtTable';
import DebtPagination from './DebtPagination';
import DebtDetailModal from './DebtDetailModal';
import DebtNotificationModal from './DebtNotificationModal';
export default function ManageDebt() {
    const state = useManageDebt();
    return (
        <div className="space-y-5 p-4 md:p-6">
            <DebtHeader {...state} />
            <DebtStats rows={state.rows} />
            <DebtTable {...state} />
            <DebtPagination {...state} />
            {state.detail && <DebtDetailModal item={state.detail} onClose={() => state.setDetail(null)} />}
            {state.target && (
                <DebtNotificationModal
                    item={state.target}
                    sending={state.sending}
                    onClose={() => {
                        if (!state.sending) state.setTarget(null);
                    }}
                    onConfirm={state.send}
                />
            )}
        </div>
    );
}
