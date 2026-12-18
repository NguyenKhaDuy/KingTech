import { AlertCircle } from 'lucide-react';

export default function ErrorMessage({ error }) {
    if (!error) return null;
    return (
        <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
            <AlertCircle size={18} className="shrink-0" />
            <span className="break-words">{error}</span>
        </div>
    );
}
