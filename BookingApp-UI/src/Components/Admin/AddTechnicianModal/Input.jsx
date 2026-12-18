export default function Input({ icon: Icon, label, suffix, required, ...props }) {
    return (
        <label className="block min-w-0 space-y-2">
            <span className="block text-sm font-medium text-slate-700">
                {label}
                {required && <span className="ml-1 text-red-500">*</span>}
            </span>
            <div className="relative">
                <Icon
                    size={18}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                    {...props}
                    required={required}
                    className={`h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white pl-10 ${suffix ? 'pr-12' : 'pr-3'} text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100 disabled:bg-slate-100`}
                />
                {suffix && (
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                        {suffix}
                    </span>
                )}
            </div>
        </label>
    );
}
