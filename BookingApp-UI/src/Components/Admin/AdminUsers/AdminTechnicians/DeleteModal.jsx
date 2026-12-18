import { Trash2, Loader2 } from "lucide-react";
export default function DeleteModal({
    technicianDelete,
    setShowDeleteModal,
    setTechnicianDelete,
    deleteTechnician,
    loading,
}) {
    return (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-3">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600"><Trash2 size={24}/></div><h2 className="text-xl font-bold">Xác nhận xóa kỹ thuật viên</h2>
                <p className="mt-3 text-slate-600">
                    Bạn có chắc muốn xóa <b>{technicianDelete?.full_name}</b>?
                </p>
                <p className="text-sm text-slate-500">{technicianDelete?.email}</p>
                <div className="mt-6 flex justify-end gap-3">
                    <button
                        disabled={loading}
                        onClick={() => {
                            setShowDeleteModal(false);
                            setTechnicianDelete(null);
                        }}
                        className="rounded-lg border px-4 py-2"
                    >
                        Hủy
                    </button>
                    <button
                        onClick={deleteTechnician}
                        disabled={loading}
                        className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="animate-spin" size={18}/> : "Xóa kỹ thuật viên"}
                    </button>
                </div>
            </div>
        </div>
    );
}
