import { useState, useEffect } from "react";

/**
 * Custom hook to detect if media query matches
 *
 * HOW IT WORKS:
 * 1. Takes a CSS media query string (e.g., "(max-width: 1200px)")
 * 2. Uses browser's matchMedia API to check if it matches
 * 3. Listens for window resize and updates when match changes
 * 4. Returns true/false boolean
 *
 * @param {string} query - CSS media query string
 * @returns {boolean} Whether the media query currently matches
 *
 * @example
 * const isNarrow = useMediaQuery('(max-width: 1200px)');
 * // isNarrow = true when window width ≤ 1200px
 * // isNarrow = false when window width > 1200px
 */
export const useMediaQuery = (query) => {
	// State to store whether the query matches
	const [matches, setMatches] = useState(false);

	useEffect(() => {
		// STEP 1: Create a MediaQueryList object
		// This is a browser API that evaluates media queries
		const media = window.matchMedia(query);

		// STEP 2: Set initial value
		// Check if the query matches right now
		if (media.matches !== matches) {
			setMatches(media.matches);
		}

		// STEP 3: Create listener function
		// This function runs whenever the media query match changes
		// (e.g., when user resizes window past the breakpoint)
		const listener = () => setMatches(media.matches);

		// STEP 4: Attach listener to media query
		// 'change' event fires when media query result changes
		media.addEventListener("change", listener);

		// STEP 5: Cleanup function
		// Removes listener when component unmounts
		// Prevents memory leaks
		return () => media.removeEventListener("change", listener);
	}, [matches, query]); // Re-run if matches or query changes

	return matches;
};

/**
 * Hook to detect narrow desktop windows (split-screen scenario)
 *
 * BREAKPOINT CHOICE:
 * - 1200px: Good for split-screen on 1920px monitors (960px per half)
 * - 1400px: More conservative, switches earlier
 * - 1024px: Too early, most desktops are wider
 *
 * @returns {boolean} true if window width ≤ 1200px
 */
export const useIsNarrowScreen = () => useMediaQuery("(max-width: 1200px)");

/**
 * Hook with manual toggle override
 * Returns { isCompact, toggleView, isNarrowScreen }
 *
 * @returns {Object} View control object
 * - isCompact: boolean - current view mode
 * - toggleView: function - toggle between views
 * - setIsCompact: function - manually set view mode
 * - isNarrowScreen: boolean - auto-detected screen size
 */
export const useResponsiveTable = () => {
	const isNarrowScreen = useIsNarrowScreen();
	const [manualOverride, setManualOverride] = useState(null);

	// If user manually toggled, use their preference
	// Otherwise, use auto-detected screen size
	const isCompact = manualOverride !== null ? manualOverride : isNarrowScreen;

	const toggleView = () => {
		setManualOverride((prev) => (prev === null ? !isNarrowScreen : !prev));
	};

	const setIsCompact = (value) => {
		setManualOverride(value);
	};

	// Reset manual override when screen size changes significantly
	useEffect(() => {
		if (manualOverride !== null) {
			// Reset if user preference matches auto-detected size
			if (manualOverride === isNarrowScreen) {
				setManualOverride(null);
			}
		}
	}, [isNarrowScreen, manualOverride]);

	return {
		isCompact,
		toggleView,
		setIsCompact,
		isNarrowScreen, // For showing/hiding toggle button
	};
};
