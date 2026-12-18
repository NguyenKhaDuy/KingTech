import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bell, X, Save, Loader2 } from 'lucide-react';
export default function NotificationTypeFormModal({ editing, form, setForm, setModalOpen, handleSave, loading }) {
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !loading) setModalOpen(false);
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [loading, setModalOpen]);
    const close = () => {
        if (!loading) setModalOpen(false);
    };
    const field =
        'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100 disabled:opacity-60';
    return createPortal(
        <div onClick={close} className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center backdrop-blur-sm bg-black/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-label="Loại thông báo"
                onClick={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSave();
                }}
                className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex shrink-0 items-center gap-3 border-b p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Bell size={24} />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-slate-900">
                            {editing != null ? 'Chỉnh sửa loại thông báo' : 'Thêm loại thông báo'}
                        </h3>
                        <p className="text-xs text-slate-500">Thông tin danh mục thông báo</p>
                    </div>
                    <button
                        type="button"
                        aria-label="Đóng"
                        disabled={loading}
                        onClick={close}
                        className="p-2 text-slate-500"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="min-h-0 space-y-4 overflow-y-auto bg-slate-50 p-5">
                    <label className="block space-y-2 text-sm font-semibold text-slate-700">
                        <span>
                            Loại thông báo <span className="text-red-500">*</span>
                        </span>
                        <input
                            required
                            autoFocus
                            disabled={loading}
                            className={field}
                            placeholder="Ví dụ: INFO, WARNING"
                            value={form.type}
                            onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                        />
                    </label>
                    <label className="block space-y-2 text-sm font-semibold text-slate-700">
                        <span>Mô tả</span>
                        <textarea
                            rows={4}
                            disabled={loading}
                            className={field}
                            placeholder="Nhập mô tả loại thông báo..."
                            value={form.description}
                            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                        />
                    </label>
                </div>
                <div className="flex shrink-0 justify-end gap-3 border-t p-5">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={close}
                        className="rounded-xl border px-4 py-2.5 text-sm"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading || !form.type.trim()}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}{' '}
                        {editing != null ? 'Lưu thay đổi' : 'Thêm mới'}
                    </button>
                </div>
            </form>
        </div>,
        document.body,
    );
}
