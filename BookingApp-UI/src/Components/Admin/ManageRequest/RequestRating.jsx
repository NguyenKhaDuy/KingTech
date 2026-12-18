import React from 'react';
import {
    Star,
    UserRound,
    CalendarDays,
    MessageSquare,
    Wrench,
    Clock,
    Award,
} from 'lucide-react';

const RATING_LABELS = {
    1: 'Rất không hài lòng',
    2: 'Không hài lòng',
    3: 'Bình thường',
    4: 'Hài lòng',
    5: 'Rất hài lòng',
};

const getAvatarUrl = (avatar) => {
    if (!avatar) return null;

    if (
        avatar.startsWith('data:') ||
        avatar.startsWith('http://') ||
        avatar.startsWith('https://')
    ) {
        return avatar;
    }

    return `data:image/jpeg;base64,${avatar}`;
};

const formatDateTime = (value) => {
    if (!value) return 'Chưa cập nhật';

    if (Array.isArray(value)) {
        const [year, month, day, hour = 0, minute = 0, second = 0] = value;
        const pad = (n) => String(n).padStart(2, '0');

        return `${pad(day)}/${pad(month)}/${year} ${pad(hour)}:${pad(minute)}:${pad(second)}`;
    }

    if (/^\d{2}-\d{2}-\d{4}/.test(value)) {
        return value.replace(
            /^(\d{2})-(\d{2})-(\d{4})/,
            '$1/$2/$3',
        );
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString('vi-VN');
};

function RatingStars({ stars = 0, size = 20 }) {
    return (
        <div className="flex items-center gap-1">
            {Array.from({ length: 5 }, (_, index) => (
                <Star
                    key={index}
                    size={size}
                    className={
                        index < stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-slate-100 text-slate-300'
                    }
                />
            ))}
        </div>
    );
}

function RatingAvatar({ avatar, name }) {
    const avatarUrl = getAvatarUrl(avatar);

    return (
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-orange-100 bg-orange-50">
            <UserRound size={23} className="text-orange-500" />

            {avatarUrl && (
                <img
                    src={avatarUrl}
                    alt={name || 'Khách hàng'}
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                    }}
                />
            )}
        </div>
    );
}

export default function RequestRating({ detail }) {
    const rating = detail?.rating;
    const technician = detail?.technicicanDTO;

    const stars = Math.min(
        5,
        Math.max(0, Number(rating?.stars) || 0),
    );

    const customerName =
        rating?.full_name ||
        detail?.customer?.full_name ||
        'Khách hàng';

    const avatar =
        rating?.avatarBase64 ||
        detail?.customer?.avatarBase64;

    const technicianName =
        technician?.full_name || 'Chưa có kỹ thuật viên';

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                        <Star size={22} />
                    </div>

                    <div>
                        <h3 className="text-base font-bold text-slate-800">
                            Đánh giá kỹ thuật viên
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Mức độ hài lòng của khách hàng
                        </p>
                    </div>
                </div>

                <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        rating
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-slate-100 text-slate-500'
                    }`}
                >
                    {rating ? 'Đã đánh giá' : 'Chưa đánh giá'}
                </span>
            </div>

            {/* BODY */}
            {!rating ? (
                <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
                    <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
                        <Star size={30} className="text-slate-300" />
                    </div>

                    <h4 className="text-sm font-semibold text-slate-700">
                        {detail?.ratingTechnician
                            ? 'Chưa có dữ liệu chi tiết đánh giá'
                            : 'Chưa có đánh giá'}
                    </h4>

                    <p className="mt-1 max-w-sm text-sm text-slate-400">
                        {detail?.ratingTechnician
                            ? 'Yêu cầu đã được đánh dấu đánh giá nhưng chưa có thông tin đánh giá trả về.'
                            : 'Khách hàng chưa gửi đánh giá cho yêu cầu dịch vụ này.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-5 p-5">
                    {/* RATING SUMMARY */}
                    <div className="flex flex-col items-center gap-5 rounded-2xl border border-amber-100 bg-amber-50/60 p-5 sm:flex-row">
                        <div className="flex min-w-[130px] flex-col items-center">
                            <div className="flex items-baseline gap-1">
                                <span className="text-5xl font-extrabold tracking-tight text-slate-900">
                                    {stars.toFixed(1)}
                                </span>

                                <span className="text-lg font-medium text-slate-400">
                                    /5
                                </span>
                            </div>

                            <div className="mt-2">
                                <RatingStars stars={stars} size={22} />
                            </div>
                        </div>

                        <div className="hidden h-20 w-px bg-amber-200 sm:block" />

                        <div className="flex-1 text-center sm:text-left">
                            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-600">
                                <Award size={15} />
                                Đánh giá dịch vụ
                            </div>

                            <h4 className="text-xl font-bold text-slate-800">
                                {RATING_LABELS[stars] ||
                                    'Chưa xác định'}
                            </h4>

                            <p className="mt-1 text-sm leading-relaxed text-slate-500">
                                Kết quả đánh giá của khách hàng đối
                                với kỹ thuật viên thực hiện dịch vụ.
                            </p>
                        </div>
                    </div>

                    {/* CUSTOMER */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                            <RatingAvatar
                                avatar={avatar}
                                name={customerName}
                            />

                            <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-400">
                                    Người đánh giá
                                </p>

                                <h4 className="break-words text-sm font-bold text-slate-800">
                                    {customerName}
                                </h4>

                                <div className="mt-1">
                                    <RatingStars stars={stars} size={15} />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <CalendarDays size={15} />

                            <span>
                                {formatDateTime(rating.created_at)}
                            </span>
                        </div>
                    </div>

                    {/* TECHNICIAN */}
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                            <Wrench size={19} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs text-slate-500">
                                Kỹ thuật viên được đánh giá
                            </p>

                            <p className="mt-0.5 break-words text-sm font-semibold text-slate-800">
                                {technicianName}
                            </p>
                        </div>
                    </div>

                    {/* COMMENT */}
                    <div>
                        <div className="mb-2.5 flex items-center gap-2">
                            <MessageSquare
                                size={17}
                                className="text-slate-500"
                            />

                            <h4 className="text-sm font-semibold text-slate-700">
                                Nội dung nhận xét
                            </h4>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                            {rating.comment?.trim() ? (
                                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                                    {rating.comment}
                                </p>
                            ) : (
                                <p className="text-sm italic text-slate-400">
                                    Khách hàng không để lại nhận xét.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* METADATA */}
                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                        <div className="min-w-0">
                            <p className="mb-1 text-xs text-slate-400">
                                Mã đánh giá
                            </p>

                            <p className="select-all break-all font-mono text-xs font-medium text-slate-600">
                                {rating.id_rating || '—'}
                            </p>
                        </div>

                        <div>
                            <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-400">
                                <Clock size={13} />
                                Cập nhật lần cuối
                            </div>

                            <p className="text-xs font-medium text-slate-600">
                                {formatDateTime(rating.updated_at)}
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}