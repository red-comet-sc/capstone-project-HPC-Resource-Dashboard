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

// export const createPieChartData = (used, requested, usedLabel, requestedLabel, colors) => {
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
			value: usedRaw,
			displayValue: usedFormatted,
			color: colors.used,
		},
		{
			name: requestedLabel,
			value: requestedRaw,
			displayValue: requestedFormatted,
			color: colors.requested,
		},
	];
};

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
