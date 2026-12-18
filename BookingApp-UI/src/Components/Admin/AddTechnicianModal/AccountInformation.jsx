import { Info } from 'lucide-react';

export default function AccountInformation() {
    return (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <Info size={19} className="mt-0.5 shrink-0 text-slate-500" />
            <div className="text-sm">
                <p className="font-semibold text-slate-700">Thông tin tài khoản</p>
                <p className="mt-1 leading-relaxed text-slate-500">
                    Mã otp sẽ được gửi email, vui lòng kiểm tra email kỹ thuật viên để lấy otp!
                </p>
            </div>
        </div>
    );
}
