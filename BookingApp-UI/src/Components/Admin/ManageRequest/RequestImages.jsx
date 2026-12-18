import React from 'react';
import Label from './Label.jsx';
import { ZoomIn } from 'lucide-react';
export default function RequestImages({ detail, setPreview }) {
    const imgs = Array.isArray(detail.image_request)
        ? detail.image_request.filter((x) => typeof x === 'string' && x)
        : [];
    return (
        <section className="rounded-2xl border bg-white p-4">
            <Label>Hình ảnh ({imgs.length})</Label>
            {imgs.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {imgs.map((img, i) => {
                        const src = img.startsWith('data:image/') ? img : `data:image/jpeg;base64,${img}`;
                        return (
                            <button
                                key={i}
                                onClick={() => setPreview(src)}
                                className="group relative overflow-hidden rounded-xl border"
                                aria-label={`Xem ảnh ${i + 1}`}
                            >
                                <img src={src} alt={`Ảnh yêu cầu ${i + 1}`} className="h-32 w-full object-cover" />
                                <span className="absolute bottom-2 right-2 rounded-lg bg-black/50 backdrop-blur-sm p-2 text-white">
                                    <ZoomIn size={16} />
                                </span>
                            </button>
                        );
                    })}
                </div>
            ) : (
                <p className="text-sm text-slate-500">Không có hình ảnh</p>
            )}
        </section>
    );
}
