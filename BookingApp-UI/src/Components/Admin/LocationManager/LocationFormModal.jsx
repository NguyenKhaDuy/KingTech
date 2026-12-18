import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, MapPin, UserRound, Loader2 } from 'lucide-react';
import LocationSelectFields from './LocationSelectFields.jsx';
export default function LocationFormModal(props) {
    const { loading } = props;
    const close = props.closeModal;
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loading) close();
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loading, close]);
    return createPortal(
        <div
            onClick={() => !loading && close()}
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Thông tin vị trí"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <MapPin size={24} />
                    </div>
                    <h3 className="flex-1 text-xl font-bold text-slate-800">
                        {props.editing ? 'Chỉnh sửa vị trí' : 'Thêm vị trí mới'}
                    </h3>
                    <button aria-label="Đóng" disabled={loading} onClick={close}>
                        <X size={20} />
                    </button>
                </header>
                <div className="min-h-0 overflow-y-auto p-5">
                    <div className="mb-5 flex items-start gap-3 rounded-xl border border-orange-100 bg-orange-50 p-4">
                        <UserRound size={22} className="shrink-0 text-orange-600" />
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-orange-700">{props.editing ? 'Người thực hiện cập nhật' : 'Người thực hiện thêm mới'}</p>
                            <p className="mt-1 font-semibold text-slate-800">{props.staffName || 'Chưa có tên'}</p>
                            <p className="mt-1 break-all text-xs text-slate-500">ID: {props.staffId || 'Không tìm thấy ID'}</p>
                            {props.editing && <p className="mt-2 break-words text-xs text-slate-600">Nhân viên đã lưu: {props.editing.staffName || 'Chưa có thông tin'}</p>}
                        </div>
                    </div>
                    <LocationSelectFields {...props} />
                </div>
                <footer className="flex shrink-0 justify-end gap-2 border-t bg-slate-50 p-4">
                    <button
                        disabled={loading}
                        onClick={close}
                        className="rounded-xl border bg-white px-4 py-2.5 text-sm"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={
                            loading ||
                            props.addressLoading ||
                            !props.staffId ||
                            !props.form.province ||
                            !props.form.district ||
                            !props.form.ward
                        }
                        onClick={props.handleSave}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                        {loading && <Loader2 size={16} className="animate-spin" />}Lưu vị trí
                    </button>
                </footer>
            </div>
        </div>,
        document.body,
    );
}
