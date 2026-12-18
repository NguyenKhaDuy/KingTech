import React from 'react';
import StatCard from './StatCard';
export default function PromotionStats({ stats }) {
    return (
        <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-6">
            {stats.map((s) => (
                <StatCard key={s.label} {...s} />
            ))}
        </div>
    );
}
