import React from "react";
import {
	Cpu,
	HardDrive,
	Clock,
	Database,
	CircleDollarSign,
	HandPlatter,
	Zap,
	MemoryStick,
	Microchip,
} from "lucide-react";
import { useJobMetadata } from "../../hooks/useJobListings";
import {
	calcGadiCost,
	getMetaStats,
	calculateEnergyMetrics,
	getsuStats,
} from "../../utils/jobDataTransformers";
import DropDownMetricCard from "./DropDownMetricCard";
import DropDownWarningDiv from "./DropDownWarningDiv";

/**
 * Job Metrics Panel - Expanded row content
 * Shows detailed metrics about a job
 */
export const DropDownMetricsPanel = ({ job, onClose, isCompact, isNarrowScreen }) => {
	// Fetch detailed metrics from API
	const { metadata, isLoading, error, refetch } = useJobMetadata(job.jobId, true);

	// Loading state
	if (isLoading) {
		return <DropDownWarningDiv errorCode="loading" />;
	}

	// Error state
	if (error) {
		if (error.includes("404")) {
			return <DropDownWarningDiv errorCode="404" />;
		} else {
			return <DropDownWarningDiv />;
		}
	}

	// No metrics yet
	if (!metadata) {
		return <DropDownWarningDiv errorCode="404" />;
	}

	const stats = getMetaStats(metadata);
	// const costStats = calcGadiCost(stats);
	const suStats = getsuStats(metadata);
	const energyStats = calculateEnergyMetrics(metadata);

	// Determine grid class based on view mode
	// Compact: always 2 columns
	// Full: responsive (2 cols on mobile, 3 on tablet, 6 on desktop)
	// console.log("isCompact:", isCompact);
	// console.log("isNarrowScreen:", isNarrowScreen);
	const gridClass =
		isNarrowScreen && !isCompact
			? "grid grid-cols-6 gap-4 w-full"
			: isNarrowScreen && isCompact
			? "grid grid-cols-3 gap-4 w-full"
			: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 w-full";

	return (
		<div className="flex w-full">
			{/* empty div to help w styling */}
			<div className="flex-1"></div>
			{/* Metrics Grid - dynamically adjust based on view mode */}
			<div className={gridClass}>
				{/* CPU Metrics */}
				<DropDownMetricCard
					icon={<Cpu size={18} />}
					label="CPU Usage"
					used={metadata.cpu_stats.avg_active_cores}
					requested={metadata.cpu_stats.allocated_cores}
					efficiency={metadata.cpu_stats.pct}
				/>
				{/* Memory metrics */}
				<DropDownMetricCard
					icon={<HardDrive size={18} />}
					label="Memory Usage"
					used={metadata.mem_stats.used_formatted}
					requested={metadata.mem_stats.allocated_formatted}
					efficiency={metadata.mem_stats.pct}
				/>

				{/* Walltime Metrics */}
				<DropDownMetricCard
					icon={<Clock size={18} />}
					label="Walltime"
					used={metadata.runtime_stats.used_formatted}
					requested={metadata.runtime_stats.allocated_formatted}
					efficiency={metadata.runtime_stats.pct}
				/>

				{/* FS Metrics or GPU */}
				{metadata.gpu_stats?.ngpus == null ? (
					// no gpu -> show fs
					<DropDownMetricCard
						icon={<Database size={18} />}
						label="Storage"
						used={metadata.fs_stats.used_formatted}
						requested={metadata.fs_stats.allocated_formatted}
						efficiency={metadata.fs_stats.pct}
					/>
				) : metadata.gpu_mem_stats != null ? (
					// has gpu mem -> show gpu mem metric
					<DropDownMetricCard
						icon={<MemoryStick size={18} />}
						label="GPU Memory"
						used={metadata.gpu_mem_stats.used_formatted}
						requested={metadata.gpu_mem_stats.allocated_formatted}
						efficiency={metadata.gpu_mem_stats.pct}
					/>
				) : (
					// no mem data -> show stats only
					<div className="flex flex-col gap-1 text-sm 2xl:text-base">
						{/* header */}
						<div
							className={`flex gap-2 items-center bg-gray-300/30 rounded-md`}
							style={{ padding: "4px" }}
						>
							<Microchip size={18} />
							<span className="font-semibold">GPU Stats</span>
						</div>
						{/* context */}
						<div style={{ padding: "0 5px" }} className="text-xs flex flex-col gap-3">
							<div className="text-wrap wrap-break-word">
								GPUs Count: <b>{metadata.gpu_stats.ngpus}</b>
							</div>
							<div className="text-wrap wrap-break-word">
								GPU Utilization: <b>{metadata.gpu_stats.pct}</b>
							</div>
						</div>
					</div>
				)}

				{/* SU */}
				<div className="flex flex-col gap-1 text-sm 2xl:text-base">
					{/* header */}
					<div
						className={`flex gap-2 items-center bg-gray-300/30 rounded-md`}
						style={{ padding: "4px" }}
					>
						<CircleDollarSign size={18} />
						<span className="font-semibold">Service Unit</span>
					</div>
					{/* context */}
					<div style={{ padding: "0 5px" }} className="text-xs">
						<div className="text-wrap wrap-break-word">
							SU Charged:
							<div className="font-semibold">{suStats.su.toFixed(2)}</div>
						</div>
						<div className="text-wrap wrap-break-word">
							Cost:
							<div className="font-semibold">${suStats.cost.toFixed(2)} AUD</div>
						</div>
					</div>
				</div>
				{/* Energy */}
				<div className="flex flex-col gap-1 text-sm 2xl:text-base">
					{/* header */}
					<div
						className={`flex gap-2 items-center bg-gray-300/30 rounded-md`}
						style={{ padding: "4px" }}
					>
						<Zap size={18} />
						<span className="font-semibold">Energy</span>
					</div>
					{/* context */}
					<div style={{ padding: "0 5px" }} className="text-xs">
						<div className="text-wrap wrap-break-word">
							Energy Consumed:
							<div className="font-semibold">
								{energyStats.total_energy_kwh.toFixed(2)} kWh
							</div>
						</div>
						<div className="text-wrap wrap-break-word">
							Energy Cost:
							<div className="font-semibold">
								${energyStats.total_cost_aud.toFixed(2)} AUD
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

/**
 * Metric Card Component
 */
const MetricCard = ({ icon, label, value, subValue, efficiency, color }) => {
	const colorClasses = {
		blue: "bg-blue-50 text-blue-600",
		purple: "bg-purple-50 text-purple-600",
		green: "bg-green-50 text-green-600",
		orange: "bg-orange-50 text-orange-600",
	};

	return (
		<div className="metric-card">
			<div className="metric-card-header">
				<div className={`metric-icon ${colorClasses[color]}`}>{icon}</div>
				<span className="metric-label">{label}</span>
			</div>
			<div className="metric-value">{value}</div>
			{subValue && <div className="metric-subvalue">{subValue}</div>}
			{efficiency && (
				<div className="metric-efficiency">
					<div className="efficiency-bar-bg">
						<div
							className="efficiency-bar-fill"
							style={{
								width: `${Math.min(efficiency, 100)}%`,
								backgroundColor: getEfficiencyColor(efficiency),
							}}
						/>
					</div>
					<span className="efficiency-text">{efficiency}% used</span>
				</div>
			)}
		</div>
	);
};

/**
 * Detail Row Component
 */
const DetailRow = ({ icon, label, value, badge }) => (
	<div className="detail-row">
		<div className="detail-label">
			{icon}
			<span>{label}</span>
		</div>
		<div className="detail-value">{badge || value}</div>
	</div>
);
