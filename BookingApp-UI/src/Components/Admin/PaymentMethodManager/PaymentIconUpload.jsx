import React from 'react';
import { ImagePlus } from 'lucide-react';
export default function PaymentIconUpload({ preview, handleFileChange, loading }) {
    return (
        <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Biểu tượng thanh toán</p>
            <label className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-slate-200 bg-white p-4 hover:border-orange-400">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                    {preview ? (
                        <img src={preview} alt="Ảnh xem trước" className="h-full w-full rounded-xl object-contain" />
                    ) : (
                        <ImagePlus size={28} />
                    )}
                </div>
                <div>
                    <p className="text-sm font-semibold text-orange-600">Chọn hình ảnh</p>
                    <p className="text-xs text-slate-500">Xem trước icon trước khi lưu</p>
                </div>
                <input
                    type="file"
                    accept="image/*"
                    disabled={loading}
                    onChange={handleFileChange}
                    className="sr-only"
                />
            </label>
        </div>
    );
}
