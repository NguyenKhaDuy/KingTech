import React from 'react';
import TechnicianRating from './TechnicianRating';
export default function TechnicianCard({ tech, visibleCount, navigate }) {
    return (
        <div
                className="shrink-0 px-2 sm:px-3 lg:px-4"
            style={{
                width: `${100 / visibleCount}%`,
            }}
        >
            <div
                className="h-full bg-white rounded-2xl border border-gray-100 shadow-lg p-4 sm:p-5 lg:p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
            >
                {/* AVATAR */}
                <div className="flex justify-center">
                    <img
                        src={`data:image/jpeg;base64,${tech.avatarBase64}`}
                        alt={tech.full_name}
                        className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 object-cover rounded-full shadow-md mb-4 sm:mb-5 border-4 border-orange-50"
                    />
                </div>

                {/* NAME */}
                <h3
                    className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 truncate w-full"
                    title={tech.full_name}
                >
                    {tech.full_name}
                </h3>

                <TechnicianRating rating={tech.total_star ?? 0} />

                {/* BUTTON */}
                <button
                    onClick={() =>
                        navigate(`/technicians/techniciandetail/${tech.id_user}`)
                    }
                    className="mt-4 sm:mt-5 lg:mt-6 w-full px-3 sm:px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm sm:text-base font-semibold transition-colors"
                >
                    Xem hồ sơ
                </button>
            </div>
        </div>
    );
}
