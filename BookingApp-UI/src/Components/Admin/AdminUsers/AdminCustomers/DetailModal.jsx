import { useEffect } from 'react';
import { UserRound, X, Loader2 } from 'lucide-react';
import Avatar from './Avatar.jsx';
import StatusBadge from './StatusBadge.jsx';
import { getStatus } from './customerUtils.js';

export default function DetailModal({ detail, loading, error, onClose }) {
    useEffect(() => {
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const key = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', key);
        return () => {
            document.body.style.overflow = previous;
            document.removeEventListener('keydown', key);
        };
    }, [onClose]);
    const fields = detail
        ? [
              ['Email', detail.email],
              ['Số điện thoại', detail.phone_number],
              ['Giới tính', { MALE: 'Nam', FEMALE: 'Nữ', OTHER: 'Khác' }[detail.gender] || detail.gender],
              ['Ngày sinh', detail.dob],
              ['Địa chỉ', detail.address],
              ['Vai trò', detail.roleDTOS?.map((r) => r.role_name).join(', ')],
              ['Ngày tạo', detail.created_at],
              ['Ngày cập nhật', detail.updated_at],
          ]
        : [];
    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Chi tiết khách hàng"
                onClick={(e) => e.stopPropagation()}
                className="flex max-h-[90vh] w-full min-w-0 max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
                    <div className="flex min-w-0 items-center gap-3">
                        <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                            <UserRound size={22} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Chi tiết khách hàng</h2>
                            <p className="text-xs text-slate-500">Thông tin hồ sơ và tài khoản</p>
                        </div>
                    </div>
                    <button
                        aria-label="Đóng"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="min-h-0 overflow-y-auto p-5 sm:p-6">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="animate-spin text-orange-500" />
                        </div>
                    ) : error ? (
                        <p className="break-words rounded-xl bg-red-50 p-4 text-sm text-red-600">{error}</p>
                    ) : (
                        detail ? (
                            <>
                                <div className="mb-4 flex flex-wrap items-center gap-4 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-white p-5">
                                    <Avatar customer={detail} large />
                                    <div className="min-w-0 flex-1">
                                        <h3 className="break-words text-xl font-bold text-slate-900">
                                            {detail.full_name || "Khách hàng"}
                                        </h3>
                                        <p className="my-1 break-all text-xs text-slate-500">ID: {detail.id_user}</p>
                                        <StatusBadge status={getStatus(detail)} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    {fields.map(([label, value]) => (
                                        <div
                                            key={label}
                                            className="min-w-0 rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                                        >
                                            <p className="text-xs text-slate-500">{label}</p>
                                            <p
                                                className="mt-1 break-words text-sm font-semibold text-slate-800"
                                                style={{ overflowWrap: 'anywhere' }}
                                            >
                                                {value || 'Chưa cập nhật'}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : <p className="py-8 text-center text-sm text-slate-500">Chưa có thông tin khách hàng.</p>
                    )}
                </div>
                <div className="flex shrink-0 justify-end border-t border-slate-100 bg-white p-5">
                    <button
                        onClick={onClose}
                        className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
                    >
                        Đóng
                    </button>
                </div>
            </div>
        </div>
    );
}
