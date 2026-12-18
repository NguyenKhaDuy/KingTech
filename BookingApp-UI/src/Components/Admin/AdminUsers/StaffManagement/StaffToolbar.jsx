import {
    Users,
    Search,
    RefreshCw,
    X,
} from 'lucide-react';
import { getStatusLabel, } from "./staffUtils";
export default function StaffToolbar({search, setSearch, statusFilter, setStatusFilter, statuses, loading, fetchStaffs, page, fetchStatuses, fetchStaffStatuses}) {
return (
                <div className="border-b border-slate-100 p-5">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <Users size={22} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">Danh sách nhân viên</h2>

                            <p className="mt-0.5 text-xs text-slate-500">Theo dõi và quản lý tài khoản nhân viên</p>
                        </div>
                    </div>

                    {/* BỘ LỌC */}

                    <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center">
                        <div className="relative min-w-0 flex-1">
                            <Search size={19} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />

                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Tìm tên, email, SĐT, chức vụ..."
                                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-10 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-50"
                            />

                            {search && (
                                <button
                                    aria-label="Xóa tìm kiếm" onClick={() => setSearch('')}
                                    className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-700"
                                >
                                    <X size={17} />
                                </button>
                            )}
                        </div>

                        <select
                            aria-label="Lọc trạng thái tài khoản" value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-orange-400"
                        >
                            <option value="ALL">Tất cả trạng thái</option>

                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {getStatusLabel(status)}
                                </option>
                            ))}
                        </select>

                        <button
                            disabled={loading}
                            onClick={() => {
                                fetchStaffs(page);
                                fetchStatuses();
                                fetchStaffStatuses();
                            }}
                            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
                            Làm mới
                        </button>
                    </div>

                    <p className="mt-3 text-xs text-slate-400">Tìm kiếm và lọc dữ liệu trên trang hiện tại.</p>
                </div>
);
}
