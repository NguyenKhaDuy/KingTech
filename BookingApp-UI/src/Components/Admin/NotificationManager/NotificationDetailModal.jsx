import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Bell, Trash2, Save } from 'lucide-react';
export default function NotificationDetailModal({ setDetail, detail }) {
    useEffect(() => {
        const old = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = old;
        };
    }, []);
    useEffect(() => {
        const fn = (e) => {
            if (e.key === 'Escape' && !false) setDetail(null);
        };
        window.addEventListener('keydown', fn);
        return () => window.removeEventListener('keydown', fn);
    }, [false, setDetail]);
    return createPortal(
        <div
            className="fixed inset-0 z-[9999] !m-0 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => {
                if (!false) setDetail(null);
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-label="Thông báo"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 p-5">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                        <Bell size={22} />
                    </div>
                    <h3 className="flex-1 text-lg font-bold text-slate-800">Chi tiết thông báo</h3>
                    <button
                        type="button"
                        aria-label="Đóng"
                        disabled={false}
                        onClick={() => setDetail(null)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </header>
                <div className="min-h-0 overflow-y-auto bg-slate-50 p-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[
                            ['ID thông báo', detail.id_notify],
                            ['Tiêu đề', detail.title],
                            ['ID người nhận', detail.id_user_notify],
                            ['Loại thông báo', detail.type],
                            ['ID loại', detail.id_type],
                            ['Tên nhân viên', detail.staffName],
                            ['ID nhân viên', detail.idStaff],
                            ['Thời gian gửi', detail.dateTime],
                            ['Ngày tạo', detail.created_at],
                            ['Cập nhật gần nhất', detail.updated_at],
                        ].map(([label, value]) => (
                            <div key={label} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
                                <p className="text-xs text-slate-500">{label}</p>
                                <p className="mt-1 break-words text-sm font-medium">
                                    {typeof value === 'object' && value !== null
                                        ? value.type || JSON.stringify(value)
                                        : (value ?? '—')}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 rounded-xl border bg-white p-4">
                        <h4 className="mb-2 font-semibold">Nội dung thông báo</h4>
                        <p className="whitespace-pre-wrap break-words text-sm">
                            {detail.message || 'Chưa có nội dung'}
                        </p>
                    </div>
                </div>
                <footer className="flex justify-end border-t p-4">
                    <button onClick={() => setDetail(null)} className="rounded-xl bg-orange-500 px-5 py-2 text-white">
                        Đóng
                    </button>
                </footer>
            </section>
        </div>,
        document.body,
    );
}
