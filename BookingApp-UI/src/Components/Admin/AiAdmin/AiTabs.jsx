import React from 'react';
import { Layers, MessageSquareText, BookOpen, FlaskConical } from 'lucide-react';
import { labels } from './aiStyles.js';
export default function AiTabs({ tab, setTab, setForm, setFilter, busy }) {
    return (
        <div role="tablist" className="mb-5 flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2">
            {[
                ['intents', Layers],
                ['examples', MessageSquareText],
                ['knowledge', BookOpen],
                ['test', FlaskConical],
            ].map(([id, Icon]) => (
                <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={tab === id}
                    disabled={busy}
                    onClick={() => {
                        setTab(id);
                        setForm(null);
                        setFilter('');
                    }}
                    className={`flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${tab === id ? 'bg-orange-50 text-orange-600 ring-1 ring-orange-100' : 'text-slate-500 hover:bg-slate-50'}`}
                >
                    <Icon size={18} />
                    {labels[id]}
                </button>
            ))}
        </div>
    );
}
