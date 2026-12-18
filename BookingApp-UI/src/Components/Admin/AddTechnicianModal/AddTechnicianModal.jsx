import { createPortal } from 'react-dom';
import LoadingOverlay from '../../../Layouts/LoadingOverLay/LoadingOverlay.jsx';
import useAddTechnician from './useAddTechnician.js';
import Input from './Input.jsx';
import ModalHeader from './ModalHeader.jsx';
import ModalFooter from './ModalFooter.jsx';
import PersonalInformation from './PersonalInformation.jsx';
import WorkInformation from './WorkInformation.jsx';
import AccountInformation from './AccountInformation.jsx';
import ErrorMessage from './ErrorMessage.jsx';

export default function AddTechnicianModal({ show, onClose, onSuccess }) {
    const { form, setForm, loading, loadingOverLay, error, handleChange, handleSubmit } = useAddTechnician({ show, onClose, onSuccess });
    if (!show) return null;

    const field = (name, label, icon, placeholder, extra = {}) => (
        <Input
            name={name}
            label={label}
            icon={icon}
            placeholder={placeholder}
            value={form[name]}
            onChange={handleChange}
            disabled={loading}
            {...extra}
        />
    );

    return createPortal(
        <>
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/55 p-3 sm:p-6 backdrop-blur-sm">
                <form
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="technician-modal-title"
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmit();
                    }}
                    className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
                >
                    <ModalHeader loading={loading} onClose={onClose} />
                    <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
                        <PersonalInformation field={field} form={form} loading={loading} setForm={setForm} />
                        <WorkInformation field={field} />
                        <AccountInformation />
                        <ErrorMessage error={error} />
                    </div>
                    <ModalFooter loading={loading} onClose={onClose} />
                </form>
            </div>
            <LoadingOverlay show={loadingOverLay} />
        </>,
        document.body,
    );
}
