import React from 'react';
import { ImagePlus, Upload } from 'lucide-react';
export default function ServiceImageUpload({ preview, handleSelectImage, busy }) {
    return (
        <div className="space-y-2">
            <p className="text-sm font-medium text-slate-700">Hình ảnh dịch vụ</p>
            <label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 hover:border-orange-400">
                {preview ? (
                    <img src={preview} alt="Ảnh xem trước" className="h-32 w-32 rounded-xl object-contain" />
                ) : (
                    <ImagePlus size={40} className="text-slate-400" />
                )}
                <span className="flex items-center gap-2 text-sm font-semibold text-orange-600">
                    <Upload size={16} />
                    {preview ? 'Đổi hình ảnh' : 'Chọn hình ảnh'}
                </span>
                <span className="text-xs text-slate-500">Chọn tệp hình ảnh từ thiết bị</span>
                <input type="file" accept="image/*" disabled={busy} onChange={handleSelectImage} className="sr-only" />
            </label>
        </div>
    );
}
