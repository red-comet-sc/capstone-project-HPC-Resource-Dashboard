/**
 * CSS class name utilities for badges and status indicators
 */

/**
 * Get CSS class for waste level badge
 * @param {string} level - Waste level (Low, Medium, High)
 * @returns {string} CSS class name
 */
export const getWasteLevelClass = (level) => {
	const classes = {
		Low: "badge badge-success",
		Medium: "badge badge-warning",
		High: "badge badge-error",
	};
	return classes[level] || "badge";
};

/**
 * Get CSS class for status badge
 * @param {string} status - Job status
 * @returns {string} CSS class name
 */
export const getStatusClass = (status) => {
	// const classes = {
	// 	completed: "badge badge-success",
	// 	failed: "badge badge-error",
	// 	timeout: "badge badge-warning",
	// 	running: "badge badge-info",
	// };
	const classes = {
		completed: "badge badge2-success",
		failed: "badge badge2-error",
		timeout: "badge badge2-warning",
		running: "badge badge2-info",
	};
	return classes[status] || "badge";
};

/**
 * Combine multiple class names (utility helper)
 * @param  {...string} classes - Class names to combine
 * @returns {string} Combined class string
 */
export const cn = (...classes) => {
	return classes.filter(Boolean).join(" ");
};

export const COLOR_CLASS = {
	blue: "bg-blue-50 text-blue-600",
	purple: "bg-purple-50 text-purple-600",
	green: "bg-green-50 text-green-600",
	orange: "bg-orange-50 text-orange-600",
};

/**
 * Get color based on efficiency percentage with smooth gradient
 * @param {number} efficiency - Efficiency percentage (0-100)
 * @returns {string} Hex color code
 */
export const getEfficiencyColor = (efficiency) => {
	if (efficiency === null || efficiency === undefined) {
		return "#9CA3AF"; // Gray
	}

	const value = Math.max(0, Math.min(100, Number(efficiency)));

	if (isNaN(value)) return "#9CA3AF";

	// Smooth gradient from red to green
	if (value >= 90) return "#059669"; // Emerald 600
	if (value >= 80) return "#10B981"; // Emerald 500
	if (value >= 70) return "#3B82F6"; // Blue 500
	if (value >= 60) return "#6366F1"; // Indigo 500
	if (value >= 50) return "#8B5CF6"; // Violet 500
	if (value >= 40) return "#F59E0B"; // Amber 500
	if (value >= 30) return "#F97316"; // Orange 500
	if (value >= 20) return "#EF4444"; // Red 500
	if (value >= 10) return "#DC2626"; // Red 600
	return "#991B1B"; // Red 800
};

export const getSUCostColor = (used, total) => {
	if (!used || !total) {
		return "text-gray-400";
	}

	if (used > total) return "text-amber-600";
	if (used < total * 0.7) return "text-red-600";
	return "text-emerald-600";
};

export const get3LevelColor = (value) => {
	if (!value) {
		return "text-gray-400";
	}

	if (value < 40) return "text-red-600";
	if (value < 80) return "text-amber-600";
	return "text-emerald-600";
};
