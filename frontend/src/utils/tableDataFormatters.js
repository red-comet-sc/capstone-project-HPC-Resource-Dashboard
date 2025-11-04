/**
 * Format ISO datetime to readable string
 * @param {string} isoString - ISO datetime string
 * @returns {string} Formatted datetime
 */
export const formatDateTime = (isoString) => {
	if (!isoString) return "N/A";

	const date = new Date(isoString);
	return date.toLocaleString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
		// hour: "2-digit",
		// minute: "2-digit",
		hour12: true,
	});
};

/**
 * Format ISO datetime to short date
 * @param {string} isoString - ISO datetime string
 * @returns {string} Short date (e.g., "Sep 25, 2025")
 */
export const formatShortDate = (isoString) => {
	if (!isoString) return "N/A";

	const date = new Date(isoString);
	return date.toLocaleDateString("en-US", {
		month: "short",
		day: "numeric",
		year: "numeric",
	});
};

/**
 * Format ISO datetime to relative time (e.g., "2 hours ago")
 * @param {string} isoString - ISO datetime string
 * @returns {string} Relative time string
 */
export const formatRelativeTime = (isoString) => {
	if (!isoString) return "N/A";

	const date = new Date(isoString);
	const now = new Date();
	const diffMs = now - date;
	const diffMins = Math.floor(diffMs / 60000);
	const diffHours = Math.floor(diffMins / 60);
	const diffDays = Math.floor(diffHours / 24);

	if (diffMins < 1) return "Just now";
	if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`;
	if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
	if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

	return formatShortDate(isoString);
};

/**
 * Extract username from email
 * @param {string} email - Full email address
 * @returns {string} Username part before @
 */
export const extractUsername = (email) => {
	if (!email) return "N/A";
	return email.split("@")[0];
};

/**
 * Truncate text with ellipsis
 * @param {string} text - Text to truncate
 * @param {number} maxLength - Maximum length
 * @returns {string} Truncated text
 */
export const truncateText = (text, maxLength = 50) => {
	if (!text || text.length <= maxLength) return text;
	return text.substring(0, maxLength) + "...";
};
