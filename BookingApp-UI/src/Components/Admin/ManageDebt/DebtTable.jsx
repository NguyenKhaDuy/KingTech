import { Eye, Send, Search, LoaderCircle, Wallet } from 'lucide-react';

import { debtAmount, money, DEBT_STATUS } from './debtUtils';
import DebtStatusBadge from './DebtStatusBadge';

import avatarDefault from '../../../assets/default-avatar.jpg';

export default function DebtTable({
    filtered,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    loading,
    error,
    reload,
    setDetail,
    setTarget,
}) {
    // Xử lý ảnh đại diện Base64
    const getAvatar = (avatarBase64) => {
        if (!avatarBase64 || !avatarBase64.trim()) {
            return avatarDefault;
        }

        const avatar = avatarBase64.trim();

        if (avatar.startsWith('data:image/')) {
            return avatar;
        }

        return `data:image/jpeg;base64,${avatar}`;
    };

    // Xử lý khi ảnh đại diện bị lỗi
    const handleAvatarError = (e) => {
        if (e.currentTarget.getAttribute('src') !== avatarDefault) {
            e.currentTarget.src = avatarDefault;
        }
    };

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {/* Tiêu đề và bộ lọc */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
                <h2 className="font-bold text-slate-800">Danh sách công nợ kỹ thuật viên</h2>

                <div className="flex flex-wrap items-center gap-2">
                    {/* Lọc trạng thái */}
                    <select
                        aria-label="Lọc trạng thái công nợ"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-xl border bg-white px-3 py-2 text-sm text-slate-600"
                    >
                        <option value="ALL">Tất cả trạng thái</option>

                        {Object.entries(DEBT_STATUS).map(([key, value]) => (
                            <option key={key} value={key}>
                                {value.label}
                            </option>
                        ))}
                    </select>

                    {/* Tìm kiếm */}
                    <div className="flex items-center gap-2 rounded-xl border px-3 py-2">
                        <Search size={18} className="text-slate-400" />

                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Tìm kiếm trên trang..."
                            className="w-56 max-w-full bg-transparent text-sm outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Loading */}
            {loading ? (
                <div className="flex justify-center gap-2 p-12 text-slate-500">
                    <LoaderCircle className="animate-spin" />
                    Đang tải dữ liệu...
                </div>
            ) : error ? (
                /* Lỗi tải dữ liệu */
                <div className="p-10 text-center text-red-600">
                    {error}

                    <button onClick={reload} className="ml-3 underline">
                        Thử lại
                    </button>
                </div>
            ) : !filtered.length ? (
                /* Không có dữ liệu */
                <div className="flex flex-col items-center gap-3 p-12 text-slate-400">
                    <Wallet size={32} />
                    Không tìm thấy công nợ
                </div>
            ) : (
                /* Bảng công nợ */
                <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                {['STT', 'Kỹ thuật viên', 'Liên hệ', 'Công nợ', 'Trạng thái', 'Thao tác'].map(
                                    (title) => (
                                        <th key={title} className="px-5 py-4">
                                            {title}
                                        </th>
                                    ),
                                )}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((r, i) => (
                                <tr
                                    key={r.id_technician ?? r.id_user ?? i}
                                    className="transition-colors hover:bg-slate-50"
                                >
                                    {/* STT */}
                                    <td className="px-5 py-4 text-slate-500">{i + 1}</td>

                                    {/* Thông tin kỹ thuật viên */}
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            {/* Ảnh đại diện */}
                                            <img
                                                src={getAvatar(r.avatarBase64)}
                                                alt={r.full_name || 'Kỹ thuật viên'}
                                                onError={handleAvatarError}
                                                loading="lazy"
                                                className="h-11 w-11 shrink-0 rounded-full border border-slate-200 bg-slate-100 object-cover"
                                            />

                                            {/* Họ tên và ID */}
                                            <div className="min-w-0">
                                                <p className="font-semibold text-slate-800">
                                                    {r.full_name || 'Chưa cập nhật'}
                                                </p>

                                                <p
                                                    className="max-w-40 truncate text-xs text-slate-400"
                                                    title={r.id_technician ?? r.id_user}
                                                >
                                                    {r.id_technician ?? r.id_user}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Thông tin liên hệ */}
                                    <td className="px-5 py-4">
                                        <p className="text-slate-700">{r.phone_number || '—'}</p>

                                        <p className="text-xs text-slate-500">{r.email || '—'}</p>
                                    </td>

                                    {/* Số tiền công nợ */}
                                    <td className="px-5 py-4 font-bold text-red-600">{money(debtAmount(r))}</td>

                                    {/* Trạng thái công nợ */}
                                    <td className="px-5 py-4">
                                        <DebtStatusBadge item={r} />
                                    </td>

                                    {/* Thao tác */}
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            {/* Xem chi tiết */}
                                            <button
                                                type="button"
                                                title="Xem chi tiết"
                                                aria-label="Xem chi tiết"
                                                onClick={() => setDetail(r)}
                                                className="rounded-lg bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
                                            >
                                                <Eye size={18} />
                                            </button>

                                            {/* Gửi thông báo công nợ */}
                                            <button
                                                type="button"
                                                title="Gửi thông báo công nợ"
                                                disabled={debtAmount(r) <= 0 || !(r.id_technician ?? r.id_user)}
                                                onClick={() => setTarget(r)}
                                                className="flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 font-semibold text-orange-600 transition hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                <Send size={15} />
                                                Nhắc nợ
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}
