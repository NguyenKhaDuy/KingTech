import React from 'react';
import { Layers, X, Save, Loader2 } from 'lucide-react';
export default function LevelFormModal({ isEdit, formData, setFormData, setModalOpen, handleSave, loading }) {
    const field =
        'w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100';
    return (
        <div
            className="fixed inset-0 z-[100] !mt-0 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
            onClick={() => !loading && setModalOpen(false)}
        >
            <form
                role="dialog"
                aria-modal="true"
                aria-label={isEdit ? 'Chỉnh sửa cấp bậc' : 'Thêm cấp bậc'}
                onClick={(e) => e.stopPropagation()}
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSave();
                }}
                className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl"
            >
                <header className="flex items-center gap-3 border-b border-slate-100 p-5">
                    <span className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Layers size={23} />
                    </span>
                    <div className="flex-1">
                        <h2 className="text-lg font-bold text-slate-800">
                            {isEdit ? 'Chỉnh sửa cấp bậc' : 'Thêm cấp bậc mới'}
                        </h2>
                        <p className="text-xs text-slate-500">Thông tin cấp bậc kỹ thuật viên</p>
                    </div>
                    <button
                        type="button"
                        aria-label="Đóng"
                        disabled={loading}
                        onClick={() => setModalOpen(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </header>
                <fieldset disabled={loading} className="space-y-5 overflow-y-auto p-5">
                    <label className="block space-y-2">
                        <span className="text-sm font-semibold text-slate-700">
                            Tên cấp bậc <span className="text-red-500">*</span>
                        </span>
                        <input
                            required
                            className={field}
                            placeholder="Nhập tên cấp bậc"
                            value={formData.level ?? ''}
                            onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                        />
                    </label>
                    <label className="block space-y-2">
                        <span className="text-sm font-semibold text-slate-700">Mô tả</span>
                        <textarea
                            rows={4}
                            className={field + ' resize-y'}
                            placeholder="Nhập mô tả cấp bậc"
                            value={formData.description ?? ''}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </label>
                </fieldset>
                <footer className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => setModalOpen(false)}
                        className="rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-600 disabled:opacity-50"
                    >
                        Hủy bỏ
                    </button>
                    <button
                        disabled={loading || !String(formData.level ?? '').trim()}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                        {loading ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}{' '}
                        {loading ? 'Đang lưu...' : 'Lưu cấp bậc'}
                    </button>
                </footer>
            </form>
        </div>
    );
}
