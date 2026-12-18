import React from 'react';
import { X, Save } from 'lucide-react';
import { styles, ui, labels } from './aiStyles.js';
import StaffInfo from './StaffInfo.jsx';

export default function AiFormModal({ form, setForm, editing, tab, intents, busy, save, notice }) {
    const input = (key, label, multiline = false) => (
        <label style={styles.field} key={key}>
            <span>{label}</span>
            {multiline ? (
                <textarea
                    rows={key === 'systemPrompt' ? 7 : 4}
                    value={form[key] || ''}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className={ui.input}
                />
            ) : (
                <input
                    value={form[key] ?? ''}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className={ui.input}
                    disabled={!!editing && key === 'code'}
                />
            )}
        </label>
    );
    return (
        <div
            style={styles.overlay}
            onMouseDown={(e) => {
                if (!busy && e.target === e.currentTarget) setForm(null);
            }}
        >
            <div style={styles.modal} role="dialog" aria-modal="true" aria-label="Biểu mẫu AI">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                        <p className="text-xs font-semibold text-orange-500">QUẢN LÝ AI</p>
                        <h3 className="mt-1 text-xl font-bold text-slate-800">
                            {editing ? 'Chỉnh sửa' : 'Thêm mới'} {labels[tab]}
                        </h3>
                    </div>
                    <button className={ui.icon} disabled={busy} aria-label="Đóng" onClick={() => setForm(null)}>
                        <X size={18} />
                    </button>
                </div>
                {tab === 'intents' ? (
                    <>
                        {input('code', 'Mã Intent')}
                        {input('name', 'Tên Intent')}
                        {input('description', 'Mô tả', true)}
                    </>
                ) : (
                    <>
                        <label style={styles.field}>
                            Intent
                            <select
                                className={ui.input}
                                value={form.intentId}
                                onChange={(e) => setForm({ ...form, intentId: e.target.value })}
                            >
                                <option value="">Chọn Intent</option>
                                {intents.map((i) => (
                                    <option key={i.id} value={i.id}>
                                        {i.code} — {i.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                        {tab === 'examples' ? (
                            <>
                                {input('exampleText', 'Câu hỏi mẫu', true)}
                                <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 accent-orange-500"
                                        checked={!!form.verified}
                                        onChange={(e) => setForm({ ...form, verified: e.target.checked })}
                                    />{' '}
                                    Đã xác minh
                                </label>
                            </>
                        ) : (
                            <>
                                {input('title', 'Tiêu đề')}
                                {input('systemPrompt', 'System Prompt', true)}
                                {input('content', 'Nội dung kiến thức', true)}
                            </>
                        )}
                    </>
                )}
                {editing && <StaffInfo item={editing} />}
                {notice && (
                    <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {notice}
                    </p>
                )}
                {tab !== 'examples' && (
                    <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
                        <input
                            type="checkbox"
                            className="h-4 w-4 accent-orange-500"
                            checked={!!form.enabled}
                            onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                        />{' '}
                        Kích hoạt
                    </label>
                )}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <button className={ui.secondary} disabled={busy} onClick={() => setForm(null)}>
                        Hủy
                    </button>
                    <button className={ui.primary} disabled={busy} onClick={save}>
                        <Save size={16} /> {busy ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </div>
        </div>
    );
}
