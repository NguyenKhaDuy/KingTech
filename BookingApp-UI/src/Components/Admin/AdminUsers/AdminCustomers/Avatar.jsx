import avatarDefault from '../../../../assets/default-avatar.jpg';

export default function Avatar({ customer, large = false }) {
    const raw = customer?.avatarBase64;
    const src = raw ? (/^(data:|https?:)/i.test(raw) ? raw : `data:image/jpeg;base64,${raw}`) : avatarDefault;
    return (
        <img
            src={src}
            alt={customer?.full_name || 'Khách hàng'}
            onError={(e) => {
                if (e.currentTarget.getAttribute('src') !== avatarDefault) e.currentTarget.src = avatarDefault;
            }}
            className={`${large ? 'h-20 w-20' : 'h-11 w-11'} shrink-0 rounded-full border-2 border-white bg-orange-50 object-cover ring-1 ring-slate-200`}
        />
    );
}
