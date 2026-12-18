import { useState, useEffect } from 'react';
import { getInitials } from './staffUtils';
export default function Avatar({ staff, size = 'md' }) {
    const [imageError, setImageError] = useState(false);

    const sizes = {
        sm: 'h-9 w-9 text-xs',
        md: 'h-11 w-11 text-sm',
        lg: 'h-24 w-24 text-2xl',
    };

    const avatar = staff?.avatarBase64;

    useEffect(() => {
        setImageError(false);
    }, [avatar]);

    const src = avatar
        ? avatar.startsWith('data:') || avatar.startsWith('http')
            ? avatar
            : `data:image/jpeg;base64,${avatar}`
        : '';

    return (
        <div
            className={`${sizes[size] || sizes.md} flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50 font-bold text-orange-600 ring-2 ring-white`}
        >
            {src && !imageError ? (
                <img
                    src={src}
                    alt={staff.full_name}
                    className="h-full w-full object-cover"
                    onError={() => setImageError(true)}
                />
            ) : (
                getInitials(staff?.full_name)
            )}
        </div>
    );
}
