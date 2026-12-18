import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function CarouselButtons({ prev, next, index, maxIndex }) {
    return (
        <>
            {/* LEFT BUTTON */}
            <button
                onClick={prev}
                disabled={index === 0}
                aria-label="Kỹ thuật viên trước"
                className="absolute z-20 left-0 sm:-left-4 lg:-left-6 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 transition-all"
            >
                <ChevronLeft
                    className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700"
                />
            </button>

            {/* RIGHT BUTTON */}
            <button
                onClick={next}
                disabled={index === maxIndex}
                aria-label="Kỹ thuật viên tiếp theo"
                className="absolute z-20 right-0 sm:-right-4 lg:-right-6 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full bg-white border border-gray-200 shadow-lg flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-100 transition-all"
            >
                <ChevronRight
                   className="w-5 h-5 sm:w-6 sm:h-6 text-gray-700"
                />
            </button>
        </>
    );
}
