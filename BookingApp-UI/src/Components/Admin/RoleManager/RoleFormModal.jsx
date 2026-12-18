import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Shield, X, Loader2 } from 'lucide-react';
export function RoleDialog({ title, children, close, busy, danger = false }) {
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const key = (e) => {
            if (e.key === 'Escape' && !busy) close();
        };
        document.addEventListener('keydown', key);
        return () => document.removeEventListener('keydown', key);
    }, [busy, close]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4"
            onClick={() => !busy && close()}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-slate-100 p-5">
                    <div
                        className={`rounded-xl p-3 ${danger ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}
                    >
                        <Shield size={22} />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-bold text-slate-900">{title}</h2>
                        <p className="text-xs text-slate-500">Quản lý vai trò KingTech</p>
                    </div>
                    <button disabled={busy} onClick={close} aria-label="Đóng" className="text-slate-500">
                        <X size={21} />
                    </button>
                </header>
                <div className="min-h-0 overflow-y-auto p-5">{children}</div>
            </section>
        </div>,
        document.body,
    );
}
export default function RoleFormModal({ editData, roleName, setRoleName, setModalOpen, saveModal, busy }) {
    const close = () => setModalOpen(false);
    return (
        <RoleDialog title={editData ? 'Cập nhật vai trò' : 'Thêm vai trò'} close={close} busy={busy}>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    saveModal();
                }}
                className="space-y-5"
            >
                <label className="block text-sm font-medium text-slate-700">
                    Tên vai trò <span className="text-red-500">*</span>
                    <input
                        autoFocus
                        required
                        disabled={busy}
                        value={roleName}
                        onChange={(e) => setRoleName(e.target.value)}
                        placeholder="VD: ADMIN, STAFF..."
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    />
                </label>
                <div className="flex justify-end gap-2 border-t pt-4">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={close}
                        className="rounded-xl border px-4 py-2.5 text-sm"
                    >
                        Hủy
                    </button>
                    <button
                        disabled={busy || !roleName.trim()}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        {busy && <Loader2 size={16} className="animate-spin" />}
                        {busy ? 'Đang lưu...' : 'Lưu vai trò'}
                    </button>
                </div>
            </form>
        </RoleDialog>
    );
}
