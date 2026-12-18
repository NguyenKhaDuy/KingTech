import React from 'react';

export default function CarouselDots({ maxIndex, index, setIndex }) {
    return (
        <div
            className="flex justify-center items-center gap-2 mt-6 lg:hidden"
        >
            {Array.from({
                length: maxIndex + 1,
            }).map((_, i) => (
                <button
                    key={i}
                    onClick={() => setIndex(i)}
                    aria-label={`Trang ${i + 1}`}
                    className={`
                        h-2
                        rounded-full
                        transition-all
                        ${index === i ? 'w-6 bg-orange-600' : 'w-2 bg-gray-300'}
                    `}
                />
            ))}
        </div>
    );
}
