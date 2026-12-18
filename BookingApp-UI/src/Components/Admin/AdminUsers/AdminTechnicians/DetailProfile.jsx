import { imageSrc, display, statusStyle, statusText, accountOf } from './technicianUtils.js';
import AccountBadge from './AccountBadge.jsx';

export default function DetailProfile({ data }) {
    return (
        <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-orange-100 bg-orange-50 p-5">
            <img
                src={imageSrc(data.avatarBase64)}
                alt="Ảnh kỹ thuật viên"
                className="h-24 w-24 shrink-0 rounded-2xl border-4 border-white shadow-sm object-cover"
            />
            <div className="min-w-0 flex-1">
                <h2 className="text-xl font-bold text-slate-900">{display(data.full_name)}</h2>
                <p className="break-all text-sm text-slate-600">{display(data.email)}</p>
                <p className="text-sm text-slate-600">{display(data.phone_number)}</p>
                <span
                    className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(data.status_technician)}`}
                >
                    {statusText(data.status_technician)}
                </span>
                <div className="mt-2">
                    <AccountBadge value={accountOf(data)} />
                </div>
            </div>
        </div>
    );
}
