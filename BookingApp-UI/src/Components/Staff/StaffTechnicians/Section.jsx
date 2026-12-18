export default function Section({ title, icon: Icon, children }) {
    return (
        <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                <span className="rounded-xl bg-orange-50 p-2 text-orange-500"><Icon size={19} /></span>
                {title}
            </h3>
            {children}
        </section>
    );
}
