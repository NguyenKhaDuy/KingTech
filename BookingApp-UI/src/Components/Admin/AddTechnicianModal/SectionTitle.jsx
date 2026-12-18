export default function SectionTitle({ icon: Icon, title }) {
    return (
        <div className="flex items-center gap-2">
            <Icon size={19} className="text-orange-600" />
            <h3 className="text-sm font-bold text-slate-800">{title}</h3>
        </div>
    );
}
