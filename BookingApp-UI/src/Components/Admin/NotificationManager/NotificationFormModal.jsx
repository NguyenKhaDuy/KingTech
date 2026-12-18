import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Bell, Trash2, Save } from 'lucide-react';
export default function NotificationFormModal({
    setModalOpen,
    editing,
    form,
    setForm,
    types,
    handleSave,
    loading,
    loadTypes,
}) {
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
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => {
                if (!loading) setModalOpen(false);
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label="Thông báo"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Bell size={22} />
                    </div>
                    <h3 className="flex-1 text-lg font-bold text-slate-800">
                        {editing ? 'Chỉnh sửa thông báo' : 'Thêm thông báo'}
                    </h3>
                    <button
                        type="button"
                        aria-label="Đóng"
                        disabled={loading}
                        onClick={() => setModalOpen(false)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </header>
                <form
                    className="min-h-0 overflow-y-auto"
                    onSubmit={(e) => {
                        e.preventDefault();
                        handleSave();
                    }}
                >
                    <div className="space-y-4 bg-slate-50 p-5">
                        <label className="block space-y-2 text-sm font-semibold">
                            Tiêu đề
                            <input
                                required
                                disabled={loading}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                            />
                        </label>
                        <label className="block space-y-2 text-sm font-semibold">
                            Nội dung
                            <textarea
                                required
                                rows={5}
                                disabled={loading}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                            />
                        </label>
                        <label className="block space-y-2 text-sm font-semibold">
                            Loại thông báo
                            <select
                                required
                                disabled={loading}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                                value={form.id_type}
                                onChange={(e) => setForm({ ...form, id_type: e.target.value })}
                            >
                                <option value="">Chọn loại thông báo</option>
                                {types.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.type} - {t.description}
                                    </option>
                                ))}
                            </select>
                        </label>
                        {!types.length && (
                            <button type="button" onClick={() => loadTypes()} className="text-sm text-orange-600">
                                Tải lại loại thông báo
                            </button>
                        )}
                    </div>
                    <footer className="flex justify-end gap-3 border-t p-4">
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => setModalOpen(false)}
                            className="rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Hủy
                        </button>
                        <button
                            disabled={loading || !types.length}
                            className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? 'Đang lưu...' : 'Lưu thông báo'}
                        </button>
                    </footer>
                </form>
            </section>
        </div>,
        document.body,
    );
}
