import React from 'react';
import { ClipboardList, CheckCircle, Clock, XCircle } from 'lucide-react';
import RequestHeader from './RequestHeader.jsx';
import RequestFilters from './RequestFilters.jsx';
import RequestTable from './RequestTable.jsx';
import RequestPagination from './RequestPagination.jsx';
import RequestDetailModal from './RequestDetailModal.jsx';
import ImagePreview from './ImagePreview.jsx';
import useManageRequest from './useManageRequest.js';
export default function ManageRequest() {
    const s = useManageRequest();
    const stats = [
        ['Yêu cầu trên trang', s.requests.length, ClipboardList, 'bg-orange-50 text-orange-600'],
        [
            'Hoàn thành',
            s.requests.filter((r) => ['COMPLETED', 'DONE'].includes(r.status_code)).length,
            CheckCircle,
            'bg-emerald-50 text-emerald-600',
        ],
        [
            'Đang thực hiện',
            s.requests.filter((r) => r.status_code === 'RECEIVING').length,
            Clock,
            'bg-blue-50 text-blue-600',
        ],
        ['Đã hủy', s.requests.filter((r) => r.status_code === 'CANCEL').length, XCircle, 'bg-red-50 text-red-600'],
    ];
    return (
        <div className="min-h-screen min-w-0 space-y-5 bg-slate-50 p-4 md:p-6">
            <RequestHeader {...s} />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map(([label, n, Icon, color]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className={`mb-3 inline-flex rounded-xl p-3 ${color}`}>
                            <Icon size={22} />
                        </div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-1 text-3xl font-bold text-slate-900">{s.loading ? '—' : n}</p>
                    </div>
                ))}
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <RequestFilters {...s} />
                <RequestTable {...s} />
                <RequestPagination {...s} />
            </div>
            {s.open && s.detail && <RequestDetailModal {...s} />}
            {s.preview && <ImagePreview {...s} />}
        </div>
    );
}
