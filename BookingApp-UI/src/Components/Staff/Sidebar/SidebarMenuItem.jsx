import React from 'react';

export default function SidebarMenuItem({ item, selected, setActive, open }) {
    const Icon = item.icon;
    return (
        <button type="button" title={item.label} aria-label={item.label} aria-current={selected ? 'page' : undefined}
            onClick={() => setActive(item.key)}
            className={`relative flex min-h-[44px] w-full items-center rounded-xl py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 ${open ? 'gap-3 px-3' : 'justify-center px-2'} ${selected ? 'bg-orange-50 font-semibold text-orange-600' : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-orange-600'}`}>
            <Icon size={20} className={`shrink-0 ${selected ? 'text-orange-500' : ''}`} />
            {open && <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>}
            {selected && <span aria-hidden="true" className="absolute right-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-orange-500" />}
        </button>
    );
}
