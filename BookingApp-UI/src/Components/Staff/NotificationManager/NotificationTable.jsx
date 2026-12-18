import React from 'react';
import { Inbox, Loader2, Search, List } from 'lucide-react';
import NotificationRow from './NotificationRow.jsx';
import NotificationPagination from './NotificationPagination.jsx';
export default function NotificationTable(props) {
    const { data, loading } = props;
    const [search, setSearch] = React.useState('');
    const filtered = data.filter((x) =>
        [x.title, x.message, x.staffName, x.id_notify, typeof x.type === 'object' ? x.type?.type : x.type].some((v) =>
            String(v ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase()),
        ),
    );
    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                        <List size={22} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800">Danh sách thông báo</h3>
                        <p className="text-xs text-slate-500">{filtered.length} thông báo phù hợp trên trang</p>
                    </div>
                </div>
                <label className="flex items-center gap-2 rounded-xl border bg-slate-50 px-3 py-2">
                    <Search size={16} className="text-slate-400" />
                    <input
                        aria-label="Tìm thông báo"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Tìm thông báo..."
                        className="bg-transparent text-sm outline-none"
                    />
                </label>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                        <tr>
                            {['Tiêu đề', 'Nội dung', 'Loại', 'Nhân viên', 'Ngày tạo', 'Thao tác'].map((h) => (
                                <th key={h} className="p-4">
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {loading || !filtered.length ? (
                            <tr>
                                <td colSpan={6} className="py-12 text-center text-slate-500">
                                    {loading ? (
                                        <Loader2 className="mx-auto mb-2 animate-spin text-orange-500" />
                                    ) : (
                                        <Inbox className="mx-auto mb-2" />
                                    )}
                                    {loading ? 'Đang tải...' : 'Không có thông báo phù hợp'}
                                </td>
                            </tr>
                        ) : (
                            filtered.map((item) => <NotificationRow key={item.id_notify} {...props} item={item} />)
                        )}
                    </tbody>
                </table>
            </div>
            <NotificationPagination {...props} />
        </section>
    );
}
