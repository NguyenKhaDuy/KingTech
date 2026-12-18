import React from 'react';
export default function FormField({ label, children }) {
    return (
        <label className="block min-w-0 space-y-2 text-sm font-medium text-slate-700">
            <span>{label}</span>
            {children}
        </label>
    );
}
