import React from 'react';
import { styles } from './aiStyles.js';
import AiHeader from './AiHeader.jsx';
import AiStats from './AiStats.jsx';
import AiNotice from './AiNotice.jsx';
import AiTabs from './AiTabs.jsx';
import AiTestPanel from './AiTestPanel.jsx';
import AiToolbar from './AiToolbar.jsx';
import AiList from './AiList.jsx';
import AiFormModal from './AiFormModal.jsx';
import useAiAdmin from './useAiAdmin.js';
export default function AiAdminPage() {
    const state = useAiAdmin();
    return (
        <div className="min-h-screen bg-slate-50">
            <div style={styles.page}>
                <AiHeader {...state} />
                <AiStats {...state} />
                <AiNotice {...state} />
                <AiTabs {...state} />
                {state.tab === 'test' ? (
                    <AiTestPanel {...state} />
                ) : (
                    <>
                        <AiToolbar {...state} />
                        <AiList {...state} />
                    </>
                )}
                {state.form && <AiFormModal {...state} />}
            </div>
        </div>
    );
}
