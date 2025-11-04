/**
 * Smooth scroll to element
 * @param {HTMLElement|string} element - DOM element or selector
 * @param {number} offset - Offset from top in pixels (default: 20)
 */
export const smoothScrollToElement = (element, offset = 20) => {
	const targetElement = typeof element === "string" ? document.querySelector(element) : element;

	if (!targetElement) return;

	const offsetTop = targetElement.offsetTop - offset;

	window.scrollTo({
		top: offsetTop,
		behavior: "smooth",
	});
};

/**
 * Smooth scroll to top of page
 */
export const smoothScrollToTop = () => {
	window.scrollTo({
		top: 0,
		behavior: "smooth",
	});
};
