import { useState, useEffect, useRef } from 'react';
import apiClient from '../../../utils/apiClient';

export default function useFeaturedTechnicians() {
    const [technicians, setTechnicians] = useState([]);
    const [index, setIndex] = useState(0);
    const [visibleCount, setVisibleCount] = useState(4);

    const containerRef = useRef(null);
    useEffect(() => {
        const fetchTechnicians = async () => {
            try {
                const res = await apiClient.get('/outstanding/technician/');

                setTechnicians(Array.isArray(res.data?.data) ? res.data.data : []);
            } catch (error) {
                console.error('Failed to fetch technicians:', error);
            }
        };

        fetchTechnicians();
    }, []);

    useEffect(() => {
        const updateVisibleCount = () => {
            if (window.innerWidth < 640) {
                // Mobile
                setVisibleCount(1);
            } else if (window.innerWidth < 1024) {
                // Tablet
                setVisibleCount(2);
            } else if (window.innerWidth < 1280) {
                // Laptop
                setVisibleCount(3);
            } else {
                // Desktop
                setVisibleCount(4);
            }
        };

        updateVisibleCount();

        window.addEventListener('resize', updateVisibleCount);

        return () => {
            window.removeEventListener('resize', updateVisibleCount);
        };
    }, []);

    useEffect(() => {
        const maxIndex = Math.max(technicians.length - visibleCount, 0);

        setIndex((current) => Math.min(current, maxIndex));
    }, [visibleCount, technicians.length]);

    const maxIndex = Math.max(technicians.length - visibleCount, 0);

    const next = () => {
        setIndex((current) => Math.min(current + 1, maxIndex));
    };

    const prev = () => {
        setIndex((current) => Math.max(current - 1, 0));
    };

    const touchStartX = useRef(null);
    const touchEndX = useRef(null);

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
            touchEndX.current = null;
    };

    const handleTouchMove = (e) => {
        touchEndX.current = e.touches[0].clientX;
    };

    const handleTouchEnd = () => {
        if (touchStartX.current === null || touchEndX.current === null) {
            return;
        }

        const distance = touchStartX.current - touchEndX.current;

        const minSwipeDistance = 50;

        if (Math.abs(distance) >= minSwipeDistance) {
            if (distance > 0) {
                next();
            } else {
                prev();
            }
        }

        touchStartX.current = null;
        touchEndX.current = null;
    };
    return { technicians, index, setIndex, visibleCount, containerRef, maxIndex, next, prev, handleTouchStart, handleTouchMove, handleTouchEnd };
}
