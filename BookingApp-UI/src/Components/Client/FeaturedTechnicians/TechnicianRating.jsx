import React from 'react';
import { Star } from 'lucide-react';
export default function TechnicianRating({ rating }) {
    return (
        <>
            <div
                className="
                    flex
                    justify-center
                    mt-2
                    sm:mt-3
                "
            >
                {[...Array(5)].map((_, j) => (
                    <Star
                        key={j}
                        className={`w-4 h-4 sm:w-5 sm:h-5
                                ${
                                    j < Math.round(rating)
                                        ? 'text-yellow-400 fill-yellow-400'
                                        : 'text-gray-300'
                                }
                            `}
                    />
                ))}
            </div>

            {/* RATING NUMBER */}
            <p
                className="text-xs sm:text-sm text-gray-500 mt-1"
            >
                {Number(rating).toFixed(1)} / 5.0
            </p>
        </>
    );
}
