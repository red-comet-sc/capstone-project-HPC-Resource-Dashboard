//! get all metrics data from metadata
export const getMetaStats = (metaData) => {
	return {
		cpu: {
			used: metaData.cpu_stats?.avg_active_cores || 0,
			requested: metaData.cpu_stats?.allocated_cores || 0,
		},
		memory: {
			used: metaData.mem_stats?.used_bytes || 0,
			requested: metaData.mem_stats?.allocated_bytes || 0,
		},
		time: {
			used: metaData.runtime_stats?.used_seconds || 0,
			requested: metaData.runtime_stats?.allocated_seconds || 0,
		},
		storage: {
			used: metaData.fs_stats?.used_bytes || 0,
			requested: metaData.fs_stats?.allocated_bytes || 0,
		},
	};
};

//! create all pie charts data from metrics
// set pie chart color
export const PIE_CHART_COLORS = {
	cpu: {
		used: "rgb(210, 150, 95)",
		requested: "rgb(241, 203, 110)",
	},
	memory: {
		used: "rgb(134, 114, 243)",
		requested: "rgb(177, 169, 240)",
	},
	time: {
		used: "#3B82F6",
		requested: "#93C5FD",
	},
	storage: {
		used: "#10B981",
		requested: "#6EE7B7",
	},
};

export const createPieChartData = (
	usedRaw,
	usedFormatted,
	usedLabel,
	requestedRaw,
	requestedFormatted,
	requestedLabel,
	colors
) => {
	return [
		{
			name: usedLabel,
			value: parseFloat(usedRaw),
			displayValue: usedFormatted,
			color: colors.used,
		},
		{
			name: requestedLabel,
			value: parseFloat(requestedRaw),
			displayValue: requestedFormatted,
			color: colors.requested,
		},
	];
};

export const createAllPieCharts = (rawMetrics, formattedMetrics) => {
	return {
		cpu: {
			data: createPieChartData(
				rawMetrics.cpu.used,
				formattedMetrics.cpu.used,
				"Average Used CPU Cores",
				rawMetrics.cpu.requested,
				formattedMetrics.cpu.requested,
				"Requested CPU",
				PIE_CHART_COLORS.cpu
			),
			title: "CPU Allocated / Requested",
		},
		memory: {
			data: createPieChartData(
				rawMetrics.memory.used,
				formattedMetrics.memory.used,
				"Actual Used Memory",
				rawMetrics.memory.requested,
				formattedMetrics.memory.requested,
				"Requested Memory",
				PIE_CHART_COLORS.memory
			),
			title: "Memory Allocated / Requested",
		},
		time: {
			data: createPieChartData(
				rawMetrics.time.used,
				formattedMetrics.time.used,
				"Actual Walltime",
				rawMetrics.time.requested,
				formattedMetrics.time.requested,
				"Requested Walltime",
				PIE_CHART_COLORS.time
			),
			title: "Walltime Allocated / Requested",
		},
		storage: {
			data: createPieChartData(
				rawMetrics.storage.used,
				formattedMetrics.storage.used,
				"Actual File System Usage",
				rawMetrics.storage.requested,
				formattedMetrics.storage.requested,
				"Requested Storage",
				PIE_CHART_COLORS.storage
			),
			title: "Storage Allocated / Requested",
		},
	};
};

//! create metric card data
export const createMetricCardData = (
	metric,
	usedRaw,
	usedFormatted,
	requestedRaw,
	requestedFormatted,
	threshold = 60
) => {
	return {
		metric,
		usedRaw,
		usedFormatted,
		requestedRaw,
		requestedFormatted,
		threshold,
	};
};

export const createAllMetricCards = (rawMetrics, formattedMetrics, threshold = 60) => {
	return {
		cpu: createMetricCardData(
			"CPU Cores",
			rawMetrics.cpu.used,
			formattedMetrics.cpu.used,
			rawMetrics.cpu.requested,
			formattedMetrics.cpu.requested,
			threshold
		),
		memory: createMetricCardData(
			"Memory",
			rawMetrics.memory.used,
			formattedMetrics.memory.used,
			rawMetrics.memory.requested,
			formattedMetrics.memory.requested,
			threshold
		),
		time: createMetricCardData(
			"WallTime",
			rawMetrics.time.used,
			formattedMetrics.time.used,
			rawMetrics.time.requested,
			formattedMetrics.time.requested,
			threshold
		),
		storage: createMetricCardData(
			"Storage",
			rawMetrics.storage.used,
			formattedMetrics.storage.used,
			rawMetrics.storage.requested,
			formattedMetrics.storage.requested,
			threshold
		),
	};
};

//! format timestamp to human-readable string
export const formatTimestamp = (timestamp) => {
	if (!timestamp) return "N/A";

	try {
		const date = new Date(timestamp);
		return date.toLocaleString("en-AU", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		});
	} catch (e) {
		console.error("Error formatting timestamp:", e);
		return "Invalid date";
	}
};
