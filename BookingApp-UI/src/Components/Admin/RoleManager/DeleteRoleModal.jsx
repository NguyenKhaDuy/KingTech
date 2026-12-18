import React from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { RoleDialog } from './RoleFormModal';
export default function DeleteRoleModal({ setConfirmOpen, deleteRole, deleteTarget, busy }) {
    const close = () => setConfirmOpen(false);
    return (
        <RoleDialog title="Xác nhận xóa vai trò" close={close} busy={busy} danger>
            <div className="space-y-4">
                <div className="mx-auto w-fit rounded-full bg-red-50 p-4 text-red-600">
                    <Trash2 size={30} />
                </div>
                <p className="text-center text-sm text-slate-700">
                    Bạn có chắc muốn xóa vai trò{' '}
                    <strong className="break-all">{deleteTarget?.role_name || 'này'}</strong>?
                </p>
                <p className="rounded-xl bg-red-50 p-3 text-center text-xs text-red-700">
                    Thao tác không thể hoàn tác và có thể ảnh hưởng đến tài khoản đang sử dụng vai trò này.
                </p>
                <div className="flex justify-end gap-2 border-t pt-4">
                    <button disabled={busy} onClick={close} className="rounded-xl border px-4 py-2.5 text-sm">
                        Hủy
                    </button>
                    <button
                        disabled={busy}
                        onClick={deleteRole}
                        className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                    >
                        {busy && <Loader2 size={16} className="animate-spin" />}
                        {busy ? 'Đang xóa...' : 'Xác nhận xóa'}
                    </button>
                </div>
            </div>
        </RoleDialog>
    );
}
