import React from 'react';
import { Layers, CheckCircle2, Clock, BookOpen } from 'lucide-react';
import { styles } from './aiStyles.js';
export default function AiStats({ stats }) {
    const cards = [
        ['Tổng Intent', stats.totalIntents, Layers, 'bg-orange-50 text-orange-600', 'Tất cả ý định'],
        ['Intent đang bật', stats.activeIntents, CheckCircle2, 'bg-emerald-50 text-emerald-600', 'Đang hoạt động'],
        ['Câu mẫu chờ duyệt', stats.pendingExamples, Clock, 'bg-amber-50 text-amber-600', 'Cần xem xét'],
        ['Kho kiến thức', stats.totalKnowledge, BookOpen, 'bg-blue-50 text-blue-600', 'Tổng mục kiến thức'],
    ];
    return (
        <div style={styles.cards}>
            {cards.map(([label, value, Icon, color, desc]) => (
                <div key={label} style={styles.card}>
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-500">{label}</span>
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
                            <Icon size={21} />
                        </div>
                    </div>
                    <div className="mt-3 text-3xl font-bold tabular-nums text-slate-800">{value ?? '—'}</div>
                    <p className="mt-2 text-xs text-slate-400">{desc}</p>
                </div>
            ))}
        </div>
    );
}
