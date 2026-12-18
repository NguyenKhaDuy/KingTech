import React from 'react';
import { Send } from 'lucide-react';
export default function NotificationSendForm({ form, setForm, sendNotification, loading }) {
    return (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
            <h3 className="flex items-center gap-2 font-bold text-slate-800">
                <span className="rounded-xl bg-orange-50 p-3 text-orange-500">
                    <Send size={20} />
                </span>{' '}
                Gửi thông báo
            </h3>
            <p className="text-sm text-slate-500">Chọn một thông báo trong bảng bên dưới để gửi.</p>
            <div className="grid gap-3 md:grid-cols-2">
                <label className="text-sm font-medium">
                    Tiêu đề
                    <input
                        readOnly
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        value={form.title || ''}
                        placeholder="Chưa chọn thông báo"
                    />
                </label>
                <label className="text-sm font-medium">
                    Đối tượng
                    <select
                        disabled={loading}
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        value={form.sendTo}
                        onChange={(e) => setForm({ ...form, sendTo: e.target.value })}
                    >
                        <option value="ALL">Toàn bộ người dùng</option>
                        <option value="USER">Người dùng cụ thể</option>
                    </select>
                </label>
            </div>
            <label className="block text-sm font-medium">
                Nội dung
                <textarea
                    readOnly
                    rows={3}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    value={form.message || ''}
                />
            </label>
            {form.sendTo === 'USER' && (
                <label className="block text-sm font-medium">
                    Email hoặc ID người nhận
                    <input
                        disabled={loading}
                        className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        value={form.userId}
                        onChange={(e) => setForm({ ...form, userId: e.target.value })}
                        placeholder="Nhập email hoặc ID người nhận"
                    />
                </label>
            )}
            <div className="flex justify-end">
                <button
                    disabled={loading || !form.id_notifi || (form.sendTo === 'USER' && !form.userId.trim())}
                    onClick={sendNotification}
                    className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Send size={16} /> Gửi thông báo
                </button>
            </div>
        </section>
    );
}
