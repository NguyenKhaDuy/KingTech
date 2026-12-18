export default function GenderSelector({ form, loading, setForm }) {
    return (
        <div className="min-w-0 space-y-2">
            <span className="block text-sm font-medium text-slate-700">Giới tính</span>
            <div className="grid grid-cols-2 gap-2">
                {['Nam', 'Nữ'].map((gender) => (
                    <button
                        key={gender}
                        type="button"
                        disabled={loading}
                        aria-pressed={form.gender === gender}
                        onClick={() => setForm((prev) => ({ ...prev, gender }))}
                        className={`h-11 rounded-lg border text-sm font-medium transition ${form.gender === gender ? 'border-orange-400 bg-orange-50 text-orange-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                    >
                        {gender}
                    </button>
                ))}
            </div>
        </div>
    );
}
