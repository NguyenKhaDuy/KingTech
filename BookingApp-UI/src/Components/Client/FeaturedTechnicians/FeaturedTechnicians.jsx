import React from 'react';
import { useNavigate } from 'react-router-dom';
import FeaturedHeader from './FeaturedHeader';
import CarouselButtons from './CarouselButtons';
import CarouselDots from './CarouselDots';
import TechnicianCard from './TechnicianCard';
import useFeaturedTechnicians from './useFeaturedTechnicians';

export default function FeaturedTechnicians() {
    const navigate = useNavigate();
    const state = useFeaturedTechnicians();
    const { technicians, index, visibleCount, containerRef, handleTouchStart, handleTouchMove, handleTouchEnd } = state;
    return (
        <section className="py-14 sm:py-16 lg:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 relative">
                <FeaturedHeader />
                <div className="relative">
                    <CarouselButtons {...state} />
                    <div ref={containerRef} className="overflow-hidden mx-5 sm:mx-7 lg:mx-0"
                        onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}>
                        <div className="flex transition-transform duration-500 ease-in-out"
                            style={{ transform: `translateX(-${index * (100 / visibleCount)}%)` }}>
                            {technicians.map((tech, i) => (
                                <TechnicianCard key={tech.id_user ?? i} tech={tech} visibleCount={visibleCount} navigate={navigate} />
                            ))}
                        </div>
                    </div>
                </div>
                {technicians.length > visibleCount && <CarouselDots {...state} />}
            </div>
        </section>
    );
}
