import React from 'react';
import { CheckCircle2, Pencil, Trash2, Layers, MessageSquareText, BookOpen } from 'lucide-react';
import { ui } from './aiStyles.js';
import StaffInfo from './StaffInfo.jsx';
export default function AiItem({ item, tab, busy, approve, changeStatus, openForm, remove }) {
    const example = tab === 'examples';
    const active = example ? item.verified : item.enabled;
    const Icon = tab === 'intents' ? Layers : example ? MessageSquareText : BookOpen;
    return (
        <article className="flex flex-wrap items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-orange-200">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                <Icon size={21} />
            </div>
            <div className="min-w-0 flex-1">
                <h3 className="break-words font-semibold text-slate-800">
                    {tab === 'intents' ? item.name : example ? item.exampleText : item.title}
                </h3>
                <p className="mt-1 break-all text-xs text-slate-400">
                    {tab === 'intents' ? item.code : item.intentCode} · #{item.id}
                </p>
                {tab === 'intents' && (
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">{item.description}</p>
                )}
                <StaffInfo item={item} />
            </div>
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    disabled={busy || (example && active)}
                    onClick={() => (example ? approve(item) : changeStatus(tab, item))}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600 hover:bg-orange-50'}`}
                >
                    <span className={`h-2 w-2 rounded-full ${active ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    {example ? (active ? 'Đã duyệt' : 'Duyệt') : active ? 'Đang bật' : 'Đã tắt'}
                </button>
                <button
                    className={ui.icon}
                    title="Chỉnh sửa"
                    aria-label="Chỉnh sửa"
                    disabled={busy}
                    onClick={() => openForm(item)}
                >
                    <Pencil size={16} />
                </button>
                {tab !== 'intents' && (
                    <button
                        className={`${ui.icon} hover:bg-red-50 hover:text-red-600`}
                        title="Xóa"
                        aria-label="Xóa"
                        disabled={busy}
                        onClick={() => remove(tab, item)}
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </article>
    );
}
