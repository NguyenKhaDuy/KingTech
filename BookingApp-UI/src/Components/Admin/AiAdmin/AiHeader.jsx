import React from 'react';
import { BrainCircuit, RefreshCw } from 'lucide-react';
import { ui } from './aiStyles.js';
export default function AiHeader({ reload, loading, busy }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-orange-100 bg-orange-50 text-orange-500">
                    <BrainCircuit size={28} />
                </div>
                <div>
                    <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
                        KingTech / Quản trị
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800">Quản lý AI</h1>
                    <p className="mt-1 text-sm text-slate-500">Quản lý ý định, câu hỏi mẫu và kho kiến thức chatbot.</p>
                </div>
            </div>
            <button type="button" className={ui.secondary} onClick={reload} disabled={loading || busy}>
                <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Làm mới
            </button>
        </div>
    );
}
