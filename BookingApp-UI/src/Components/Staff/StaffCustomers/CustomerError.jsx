import { AlertCircle } from 'lucide-react';

export default function CustomerError({ error, setRefresh }) {
    return error ? (
        <div
            role="alert"
            className="m-5 flex items-center gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600"
        >
            <AlertCircle size={18} className="shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
            <button onClick={() => setRefresh((v) => v + 1)} className="shrink-0 font-semibold underline">
                Thử lại
            </button>
        </div>
    ) : null;
}
