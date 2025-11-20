//! get all metrics data from metadata
export const getMetaStats = (metaData) => {
	return {
		cpu: {
			used: metaData.cpu_stats?.avg_active_cores || 0,
			requested: metaData.cpu_stats?.allocated_cores || 0,
			pct: metaData.cpu_stats?.pct || 0,
		},
		memory: {
			used: metaData.mem_stats?.used_bytes || 0,
			used_formatted: metaData.mem_stats?.used_formatted || 0,
			requested: metaData.mem_stats?.allocated_bytes || 0,
			requested_formatted: metaData.mem_stats?.allocated_formatted || 0,
			pct: metaData.mem_stats?.pct || 0,
		},
		time: {
			used: metaData.runtime_stats?.used_seconds || 0,
			used_formatted: metaData.runtime_stats?.used_formatted || 0,
			requested: metaData.runtime_stats?.allocated_seconds || 0,
			requested_formatted: metaData.runtime_stats?.allocated_formatted || 0,
			pct: metaData.runtime_stats?.pct || 0,
		},
		storage: {
			used: metaData.fs_stats?.used_bytes || 0,
			used_formatted: metaData.fs_stats?.used_formatted || 0,
			requested: metaData.fs_stats?.allocated_bytes || 0,
			requested_formatted: metaData.fs_stats?.allocated_formatted || 0,
			pct: metaData.fs_stats?.pct || 0,
		},
		gpu_mem: {
			used: metaData.gpu_mem_stats?.used_bytes || 0,
			used_formatted: metaData.gpu_mem_stats?.used_formatted || 0,
			requested: metaData.gpu_mem_stats?.allocated_bytes || 0,
			requested_formatted: metaData.gpu_mem_stats?.allocated_formatted || 0,
			pct: metaData.gpu_mem_stats?.pct || 0,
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
	gpu: {
		used: "rgb(236, 72, 153)", // pink-500
		requested: "rgb(251, 182, 206)", // pink-300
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

export const createAllPieCharts = (stats) => {
	return {
		cpu: {
			data: createPieChartData(
				stats.cpu.used,
				stats.cpu.used,
				"Average Utilised CPU Cores",
				stats.cpu.requested,
				stats.cpu.requested,
				"Requested CPU Cores",
				PIE_CHART_COLORS.cpu
			),
			title: "CPU Allocated / Requested",
		},
		memory: {
			data: createPieChartData(
				stats.memory.used,
				stats.memory.used_formatted,
				"Actual Used Memory",
				stats.memory.requested,
				stats.memory.requested_formatted,
				"Requested Memory",
				PIE_CHART_COLORS.memory
			),
			title: "System Memory Allocated / Requested",
		},
		time: {
			data: createPieChartData(
				stats.time.used,
				stats.time.used_formatted,
				"Actual Walltime",
				stats.time.requested,
				stats.time.requested_formatted,
				"Requested Walltime",
				PIE_CHART_COLORS.time
			),
			title: "Walltime Allocated / Requested",
		},
		storage: {
			data: createPieChartData(
				stats.storage.used,
				stats.storage.used_formatted,
				"Actual File System Usage",
				stats.storage.requested,
				stats.storage.requested_formatted,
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

export const createAllMetricCards = (stats, threshold = 60) => {
	return {
		cpu: createMetricCardData(
			"CPU Cores",
			stats.cpu.used,
			stats.cpu.used,
			stats.cpu.requested,
			stats.cpu.requested,
			threshold
		),
		gpu_mem: createMetricCardData(
			"GPU Memory",
			stats.gpu_mem.used,
			stats.gpu_mem.used_formatted,
			stats.gpu_mem.requested,
			stats.gpu_mem.requested_formatted,
			threshold
		),
		memory: createMetricCardData(
			"System Memory",
			stats.memory.used,
			stats.memory.used_formatted,
			stats.memory.requested,
			stats.memory.requested_formatted,
			threshold
		),
		time: createMetricCardData(
			"WallTime",
			stats.time.used,
			stats.time.used_formatted,
			stats.time.requested,
			stats.time.requested_formatted,
			threshold
		),
		storage: createMetricCardData(
			"Storage",
			stats.storage.used,
			stats.storage.used_formatted,
			stats.storage.requested,
			stats.storage.requested_formatted,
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
		// console.error("Error formatting timestamp:", e);
		return "Invalid date";
	}
};

export const calcGadiCost = (stats) => {
	const SU_COST = 0.04; // $0.04 per SU (excl. GST)
	const MEMORY_PER_SU = 4; // 4 GB per SU on standard nodes
	const GADI_MULTIPLIER = 2; // Gadi charging multiplier
	const BYTES_TO_GB = 1024 * 1024 * 1024; // 1 GB = 1,073,741,824 bytes
	const SECONDS_TO_HOURS = 3600; // 1 hour = 3600 seconds

	const requested_ncpus = stats.cpu.requested;
	const used_ncpus = stats.cpu.used;
	const requested_memory_gb = stats.memory.requested / BYTES_TO_GB;
	const used_memory_gb = stats.memory.used / BYTES_TO_GB;
	const requested_walltime_hours = stats.time.requested / SECONDS_TO_HOURS;
	const actual_walltime_hours = stats.time.used / SECONDS_TO_HOURS;
	const requested_storage_gb = stats.storage.requested / BYTES_TO_GB;
	const used_storage_gb = stats.storage.used / BYTES_TO_GB;

	// Calculate CPU-based SU
	const cpu_su_requested = requested_ncpus;

	// Calculate memory-based SU
	const mem_su_requested = requested_memory_gb / MEMORY_PER_SU;

	// Take the maximum (you're charged for whichever is higher)
	const su_per_hour_requested = Math.max(cpu_su_requested, mem_su_requested);

	// Total SU charged (what you actually pay for)
	const total_su_charged = su_per_hour_requested * requested_walltime_hours * GADI_MULTIPLIER;

	// ========== ACTUAL/USED SU CALCULATION ==========

	// Calculate actual CPU-based SU
	const cpu_su_used = used_ncpus;

	// Calculate actual memory-based SU
	const mem_su_used = used_memory_gb / MEMORY_PER_SU;

	// Take the maximum for actual usage
	const su_per_hour_used = Math.max(cpu_su_used, mem_su_used);

	// Total SU actually used (if you were charged fairly)
	const total_su_used = su_per_hour_used * actual_walltime_hours * GADI_MULTIPLIER;

	// ========== WASTED SU CALCULATION ==========

	// Wasted due to walltime overestimation
	const walltime_wasted_su =
		su_per_hour_requested *
		(requested_walltime_hours - actual_walltime_hours) *
		GADI_MULTIPLIER;

	// Wasted due to resource (CPU/memory) overestimation during actual runtime
	const resource_wasted_su =
		(su_per_hour_requested - su_per_hour_used) * actual_walltime_hours * GADI_MULTIPLIER;

	// Total wasted SU
	const total_wasted_su = total_su_charged - total_su_used;

	// ========== COST CALCULATION ==========

	const total_cost = total_su_charged * SU_COST;
	const used_cost = total_su_used * SU_COST;
	const wasted_cost = total_wasted_su * SU_COST;
	const walltime_wasted_cost = walltime_wasted_su * SU_COST;
	const resource_wasted_cost = resource_wasted_su * SU_COST;

	// ========== CHARGING BASIS ==========

	const charged_on = cpu_su_requested > mem_su_requested ? "CPU" : "Memory";
	const used_based_on = cpu_su_used > mem_su_used ? "CPU" : "Memory";

	// ========== RETURN RESULTS ==========

	return {
		// SU Metrics
		su: {
			total_charged: parseFloat(total_su_charged.toFixed(2)),
			total_used: parseFloat(total_su_used.toFixed(2)),
			total_wasted: parseFloat(total_wasted_su.toFixed(2)),
			walltime_wasted: parseFloat(walltime_wasted_su.toFixed(2)),
			resource_wasted: parseFloat(resource_wasted_su.toFixed(2)),
			su_per_hour_requested: parseFloat(su_per_hour_requested.toFixed(2)),
			su_per_hour_used: parseFloat(su_per_hour_used.toFixed(2)),
		},

		// Cost Metrics (in AUD, excl. GST)
		cost: {
			total: parseFloat(total_cost.toFixed(2)),
			used: parseFloat(used_cost.toFixed(2)),
			wasted: parseFloat(wasted_cost.toFixed(2)),
			walltime_wasted: parseFloat(walltime_wasted_cost.toFixed(2)),
			resource_wasted: parseFloat(resource_wasted_cost.toFixed(2)),
		},

		// Additional Context
		metadata: {
			charged_on,
			used_based_on,
			is_memory_bound: mem_su_requested > cpu_su_requested,
			gadi_multiplier: GADI_MULTIPLIER,
			su_cost_rate: SU_COST,
		},
	};
};

export function getsuStats(metadata) {
	const SU_COST = 0.04;
	const su = metadata.service_unit; // charged
	const cost = su * SU_COST; // in AUD
	return {
		su: su,
		cost: cost,
	};
}

export function calculateEnergyMetrics(metaData) {
	// ========== CONFIGURATION ==========
	const config = {
		// Power Usage Effectiveness - datacenter efficiency
		// 1.0 = perfect efficiency, 1.2 = 20% overhead for cooling/infrastructure
		ENERGY_PUE: 1.2,

		// CPU power consumption per core (Watts)
		// Typical range: 8-20W depending on CPU model and load
		ENERGY_CPU_W_PER_CORE: 10,

		// GPU power consumption per board (Watts)
		// V100: ~300W, A100: ~400W, H100: ~700W
		ENERGY_GPU_W_PER_BOARD: 300,

		// Electricity rate (AUD per kWh)
		// Australian datacenter rates typically $0.10-$0.20 per kWh
		ELECTRICITY_RATE_PER_KWH: 0.15,

		// Memory power (optional - typically small)
		// ~3-5W per 8GB DIMM, usually negligible compared to CPU/GPU
		ENERGY_MEMORY_W_PER_GB: 0.375, // 3W per 8GB = 0.375W per GB
	};

	// ========== CPU ENERGY CALCULATION ==========

	let cpu_hours = 0;

	// Use avg_active_cores × actual runtime (most accurate)
	if (metaData.cpu_stats?.avg_active_cores && metaData.runtime_stats?.used_seconds) {
		cpu_hours =
			(metaData.cpu_stats.avg_active_cores * metaData.runtime_stats.used_seconds) / 3600;
	} else if (metaData.cpu_stats?.allocated_cores && metaData.runtime_stats?.used_seconds) {
		// Fallback: use allocated cores × actual runtime
		cpu_hours =
			(metaData.cpu_stats.allocated_cores * metaData.runtime_stats.used_seconds) / 3600;
	}

	// CPU energy in kWh
	const cpu_kwh = cpu_hours * (config.ENERGY_CPU_W_PER_CORE / 1000);

	// ========== GPU ENERGY CALCULATION ==========

	let gpu_kwh = 0;
	let gpu_hours = 0;

	if (metaData.gpu_stats?.ngpus && metaData.runtime_stats?.used_seconds) {
		// Calculate GPU hours based on number of GPUs and runtime
		gpu_hours = (metaData.gpu_stats.ngpus * metaData.runtime_stats.used_seconds) / 3600;

		// Apply GPU utilization percentage if available
		if (metaData.gpu_stats?.pct) {
			// Adjust for actual utilization (assuming pct is the average utilization)
			gpu_hours = gpu_hours * (metaData.gpu_stats.pct / 100);
		}

		gpu_kwh = gpu_hours * (config.ENERGY_GPU_W_PER_BOARD / 1000);
	}

	// ========== MEMORY ENERGY CALCULATION (Optional) ==========

	let memory_kwh = 0;
	if (metaData.mem_stats?.used_bytes && metaData.runtime_stats?.used_seconds) {
		const memory_gb = metaData.mem_stats.used_bytes / (1024 * 1024 * 1024);
		const memory_hours = metaData.runtime_stats.used_seconds / 3600;
		memory_kwh = memory_hours * memory_gb * (config.ENERGY_MEMORY_W_PER_GB / 1000);
	}

	// ========== TOTAL ENERGY WITH PUE ==========

	const compute_energy_kwh = cpu_kwh + gpu_kwh + memory_kwh;
	const total_energy_kwh = config.ENERGY_PUE * compute_energy_kwh;

	// Infrastructure overhead from PUE
	const infrastructure_overhead_kwh = total_energy_kwh - compute_energy_kwh;

	// ========== COST CALCULATION ==========

	const energy_cost_aud = total_energy_kwh * config.ELECTRICITY_RATE_PER_KWH;
	const compute_cost = compute_energy_kwh * config.ELECTRICITY_RATE_PER_KWH;
	const infrastructure_cost = infrastructure_overhead_kwh * config.ELECTRICITY_RATE_PER_KWH;

	// ========== CO2 EMISSIONS (Optional - Australian Grid) ==========
	// Australian electricity grid: ~0.7 kg CO2 per kWh (varies by state)
	const CO2_KG_PER_KWH = 0.7;
	const co2_emissions_kg = total_energy_kwh * CO2_KG_PER_KWH;

	// ========== EFFICIENCY METRICS ==========

	const cpu_efficiency = metaData.cpu_stats?.pct || 0;
	const runtime_efficiency = metaData.runtime_stats?.pct || 0;
	const gpu_efficiency = metaData.gpu_stats?.pct || 0;

	// ========== RETURN RESULTS ==========

	return {
		// Total metrics
		total_energy_kwh: parseFloat(total_energy_kwh.toFixed(4)),
		total_cost_aud: parseFloat(energy_cost_aud.toFixed(4)),

		// Breakdown by component
		breakdown: {
			cpu_kwh: parseFloat(cpu_kwh.toFixed(4)),
			gpu_kwh: parseFloat(gpu_kwh.toFixed(4)),
			memory_kwh: parseFloat(memory_kwh.toFixed(4)),
			compute_kwh: parseFloat(compute_energy_kwh.toFixed(4)),
			infrastructure_kwh: parseFloat(infrastructure_overhead_kwh.toFixed(4)),
		},

		// Cost breakdown
		cost_breakdown: {
			compute_cost: parseFloat(compute_cost.toFixed(4)),
			infrastructure_cost: parseFloat(infrastructure_cost.toFixed(4)),
		},

		// Hours breakdown
		hours: {
			cpu_hours: parseFloat(cpu_hours.toFixed(2)),
			gpu_hours: parseFloat(gpu_hours.toFixed(2)),
			runtime_hours: metaData.runtime_stats?.used_seconds
				? parseFloat((metaData.runtime_stats.used_seconds / 3600).toFixed(2))
				: 0,
		},

		// Environmental impact
		environmental: {
			co2_kg: parseFloat(co2_emissions_kg.toFixed(3)),
			co2_tons: parseFloat((co2_emissions_kg / 1000).toFixed(6)),
		},

		// Efficiency metrics
		efficiency: {
			cpu_utilization: cpu_efficiency,
			runtime_utilization: runtime_efficiency,
			gpu_utilization: gpu_efficiency,
		},

		// Configuration used
		config: {
			pue: config.ENERGY_PUE,
			cpu_w_per_core: config.ENERGY_CPU_W_PER_CORE,
			gpu_w_per_board: config.ENERGY_GPU_W_PER_BOARD,
			electricity_rate: config.ELECTRICITY_RATE_PER_KWH,
		},

		// Equivalents for context
		equivalents: {
			// Average household uses ~20 kWh per day in Australia
			household_days: parseFloat((total_energy_kwh / 20).toFixed(2)),
			// Average LED bulb is 10W
			led_bulb_hours: parseFloat((total_energy_kwh * 100).toFixed(0)),
			// Trees needed to offset CO2 (1 tree absorbs ~21kg CO2/year)
			trees_to_offset: parseFloat((co2_emissions_kg / 21).toFixed(2)),
		},

		// Resource details (for debugging/display)
		resources: {
			cpu_cores_used: metaData.cpu_stats?.avg_active_cores || 0,
			cpu_cores_allocated: metaData.cpu_stats?.allocated_cores || 0,
			gpus_allocated: metaData.gpu_stats?.ngpus || 0,
			memory_gb_used: metaData.mem_stats?.used_bytes
				? parseFloat((metaData.mem_stats.used_bytes / 1024 ** 3).toFixed(2))
				: 0,
			runtime_seconds: metaData.runtime_stats?.used_seconds || 0,
		},
	};
}
