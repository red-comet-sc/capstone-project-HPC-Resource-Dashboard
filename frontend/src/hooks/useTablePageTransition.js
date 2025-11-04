import { useState, useEffect } from "react";

/**
 * Custom hook for smooth page transitions
 * Manages fade effect when data changes
 *
 * @param {Array} data - Data array to watch for changes
 * @param {boolean} isLoading - Loading state
 * @param {number} transitionDuration - Duration in ms (default: 150)
 * @returns {Object} { displayData, isTransitioning }
 */
export const usePageTransition = (data, isLoading, transitionDuration = 150) => {
	const [isTransitioning, setIsTransitioning] = useState(false);
	const [displayData, setDisplayData] = useState(data);

	useEffect(() => {
		// Only transition when data changes and not loading
		if (!isLoading && data.length > 0) {
			// Start fade out
			setIsTransitioning(true);

			// Wait for fade out, then update content and fade in
			const timer = setTimeout(() => {
				setDisplayData(data);
				setIsTransitioning(false);
			}, transitionDuration);

			return () => clearTimeout(timer);
		} else if (!isLoading) {
			// Empty state or initial load - no transition
			setDisplayData(data);
			setIsTransitioning(false);
		}
	}, [data, isLoading, transitionDuration]);

	return { displayData, isTransitioning };
};
