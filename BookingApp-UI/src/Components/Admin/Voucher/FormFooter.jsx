import React from 'react';
import { Loader2 } from 'lucide-react';
import { btn, primary } from './voucherUtils';
export default function FormFooter({ close, busy, label, disabled = false }) {
    return (
        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-slate-200 bg-slate-50 py-3">
            <button type="button" className={btn} disabled={busy} onClick={close}>
                Hủy
            </button>
            <button type="submit" className={primary} disabled={busy || disabled}>
                {busy && <Loader2 size={16} className="animate-spin" />}
                {label}
            </button>
        </div>
    );
}
