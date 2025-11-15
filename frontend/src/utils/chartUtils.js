// color theme for the chart
export const DEFAULT_COLOR_SCHEME = {
	requested: "#ef4444",
	allocated: "#3b82f6",
	efficient: "#10b981",
	inefficient: "#f59e0b",
};

export const getBarColor = (wastePct) => {
	if (wastePct >= 60) return "#6366f1";
	if (wastePct >= 40) return "#818cf8";
	else return "#c7d2fe";
};

export const getEfficiencyColorHR = (efficiency) => {
	if (efficiency === null || efficiency === undefined) {
		return "#9CA3AF"; // Gray
	}

	const value = Math.max(0, Math.min(100, Number(efficiency)));

	if (isNaN(value)) return "#9CA3AF";

	// Reversed: Red for high values, Green for low values
	if (value >= 90) return "#991B1B"; // Red 800 - Worst
	if (value >= 80) return "#DC2626"; // Red 600
	if (value >= 70) return "#EF4444"; // Red 500
	if (value >= 60) return "#F97316"; // Orange 500
	if (value >= 50) return "#F59E0B"; // Amber 500
	if (value >= 40) return "#8B5CF6"; // Violet 500
	if (value >= 30) return "#6366F1"; // Indigo 500
	if (value >= 20) return "#3B82F6"; // Blue 500
	if (value >= 10) return "#10B981"; // Emerald 500
	return "#059669"; // Emerald 600 - Best
};

export const getEfficiencyGreen = (efficiency) => {
	if (efficiency === null || efficiency === undefined) {
		return "#9CA3AF"; // Gray
	}

	const value = Math.max(0, Math.min(100, Number(efficiency)));

	if (isNaN(value)) return "#9CA3AF";

	// All green gradient: Higher value = Darker green
	if (value >= 90) return "#064e3b"; // Emerald 950 - Darkest
	if (value >= 80) return "#065f46"; // Emerald 900
	if (value >= 70) return "#047857"; // Emerald 800
	if (value >= 60) return "#059669"; // Emerald 700
	if (value >= 50) return "#10b981"; // Emerald 600
	if (value >= 40) return "#34d399"; // Emerald 500
	if (value >= 30) return "#6ee7b7"; // Emerald 400
	if (value >= 20) return "#a7f3d0"; // Emerald 300
	if (value >= 10) return "#d1fae5"; // Emerald 200
	return "#ecfdf5"; // Emerald 100 - Lightest
};

// Calculate plot dimensions
export const calculatePlotDimensions = (chartWidth, chartHeight, padding) => {
	return {
		plotWidth: chartWidth - padding.left - padding.right,
		plotHeight: chartHeight - padding.top - padding.bottom,
	};
};

// Create Y-axis scale function
export const createYScale = (maxValue, plotHeight) => {
	return (value) => {
		return plotHeight - (value / maxValue) * plotHeight;
	};
};

// Generate Y-axis tick values
export const generateYTicks = (maxValue, tickCount = 6) => {
	return Array.from({ length: tickCount }, (_, i) => {
		return (maxValue / (tickCount - 1)) * i;
	});
};

export const formatBytes = (bytes, decimals = 1) => {
	if (bytes === 0) return "0 B";

	const k = 1024;
	const sizes = ["B", "KB", "MB", "GB", "TB", "PB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));

	const value = bytes / Math.pow(k, i);
	const formatted = value % 1 === 0 ? value : value.toFixed(decimals);

	return `${formatted} ${sizes[i]}`;
};

/**
 * Detect metric type and format accordingly
 */
export const detectMetricType = (metricName) => {
	const lowerName = metricName.toLowerCase();

	if (
		lowerName.includes("memory") ||
		lowerName.includes("storage") ||
		lowerName.includes("byte")
	) {
		return "bytes";
	} else if (lowerName.includes("time") || lowerName.includes("wall")) {
		return "time";
	} else if (
		lowerName.includes("cpu") ||
		lowerName.includes("core") ||
		lowerName.includes("gpu")
	) {
		return "cores";
	}

	return "default";
};

/**
 * Format value based on metric type
 */
export const formatValueByMetric = (value, metricType) => {
	switch (metricType) {
		case "bytes":
			return formatBytes(value);

		case "time":
			// Format seconds to hours/minutes
			if (value < 60) return `${value}s`;
			if (value < 3600) return `${(value / 60).toFixed(1)}m`;
			return `${(value / 3600).toFixed(1)}h`;

		case "cores":
			return value % 1 === 0 ? value.toString() : value.toFixed(1);

		default:
			return value;
	}
};

/**
 * Generate Y-ticks with automatic formatting
 */
export const generateYTicksAuto = (maxValue, tickCount = 6, metricName = "") => {
	const metricType = detectMetricType(metricName);

	const ticks = Array.from({ length: tickCount }, (_, i) => {
		return (maxValue / (tickCount - 1)) * i;
	});

	return ticks.map((value) => ({
		value: value,
		label: formatValueByMetric(value, metricType),
	}));
};

// Calculate efficiency
export const calculateEfficiency = (allocated, requested) => {
	if (requested === 0) return 0;
	return allocated / requested;
};

// Calculate comprehensive job statistics
export const calculateJobStats = (job) => {
	const efficiency = calculateEfficiency(job.allocated, job.requested);
	const waste = job.requested - job.allocated;
	const wastePercent = (waste / job.requested) * 100;

	return {
		efficiency,
		efficiencyPercent: efficiency * 100,
		waste,
		wastePercent,
		isEfficient: efficiency >= 0.8,
		isVeryInefficient: efficiency < 0.5,
	};
};

// Generate sample data for testing
export const generateSampleData = (count = 30) => {
	return Array.from({ length: count }, (_, i) => ({
		jobId: String(i + 1),
		allocated: Math.random() * 20 + 5,
		requested: Math.random() * 15 + 15,
		unit: "CPU cores",
		timestamp: new Date(Date.now() - (count - 1 - i) * 86400000).toLocaleDateString(),
		user: `user${Math.floor(Math.random() * 5) + 1}`,
		queue: ["normal", "express", "gpu"][Math.floor(Math.random() * 3)],
	}));
};

// Export data to CSV
// export const exportToCSV = (jobs, filename = "resource-allocation.csv") => {
// 	const headers = [
// 		"Job ID",
// 		"Allocated",
// 		"Requested",
// 		"Efficiency (%)",
// 		"Waste",
// 		"User",
// 		"Queue",
// 		"Timestamp",
// 	];

// 	const rows = jobs.map((job) => {
// 		const efficiency = calculateEfficiency(job.allocated, job.requested) * 100;
// 		const waste = job.requested - job.allocated;

// 		return [
// 			job.jobId,
// 			job.allocated.toFixed(1),
// 			job.requested.toFixed(1),
// 			efficiency.toFixed(1),
// 			waste.toFixed(1),
// 			job.user,
// 			job.queue,
// 			job.timestamp,
// 		];
// 	});

// 	const csvContent = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

// 	const blob = new Blob([csvContent], { type: "text/csv" });
// 	const url = window.URL.createObjectURL(blob);
// 	const a = document.createElement("a");
// 	a.href = url;
// 	a.download = filename;
// 	a.click();
// 	window.URL.revokeObjectURL(url);
// };

export const formatJobId = (jobId) => {
	// Extract just the number part: "150844810.gadi-pbs" → "...4810"
	const match = jobId.match(/(\d{4})\./);
	return match ? `...${match[1]}` : jobId.slice(-8);
};
