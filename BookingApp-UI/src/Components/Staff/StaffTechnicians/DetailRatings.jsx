import { Star } from 'lucide-react';
import { imageSrc, display } from './technicianUtils.js';
import Section from './Section.jsx';

export default function DetailRatings({ ratings }) {
    return (
        <Section title={`Đánh giá khách hàng (${ratings.length})`} icon={Star}>
            {ratings.length ? (
                <div className="max-h-64 space-y-3 overflow-y-auto">
                    {ratings.map((r, i) => (
                        <div key={r.id_rating || i} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4">
                            <img
                                src={imageSrc(r.avatarBase64)}
                                alt="Người đánh giá"
                                className="h-10 w-10 rounded-full object-cover"
                            />
                            <div className="min-w-0">
                                <div className="font-medium">{display(r.full_name || r.customer_name)}</div>
                                <div className="text-yellow-500">
                                    {'★'.repeat(Math.max(0, Math.min(5, Number(r.stars) || 0)))}{' '}
                                    <span className="text-xs text-slate-500">({display(r.stars)}/5)</span>
                                </div>
                                <p className="text-sm text-slate-700">{display(r.comment)}</p>
                                <p className="mt-1 text-xs text-slate-400">{display(r.created_at)}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-slate-500">Chưa có đánh giá</p>
            )}
        </Section>
    );
}
