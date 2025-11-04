import React from "react";
import {
	Cpu,
	HardDrive,
	Clock,
	Activity,
	TrendingUp,
	Database,
	Zap,
	BarChart3,
	ExternalLink,
	AlertCircle,
	RefreshCw,
} from "lucide-react";
import { useJobMetrics } from "../../hooks/useJobMerics";
import DropDownMetricCard from "./DropDownMetricCard";
import { getWasteLevelClass, getStatusClass } from "../../utils/classScheme";
import DropDownWarningDiv from "./DropDownWarningDiv";

/**
 * Job Metrics Panel - Expanded row content
 * Shows detailed metrics about a job
 */
export const DropDownMetricsPanel = ({ job, onClose }) => {
	// Fetch detailed metrics from API
	const { metrics, isLoading, error, refetch } = useJobMetrics(job.jobId, true);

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
	if (!metrics) {
		return <DropDownWarningDiv errorCode="404" />;
	}

	return (
		<div className="flex w-full">
			{/* empty div to help w styling */}
			<div className="flex-1"></div>
			{/* Metrics Grid */}
			<div className="sm:flex-15 md:flex-25 flex w-full justify-between gap-4">
				{/* CPU Metrics */}
				<DropDownMetricCard
					icon={<Cpu size={18} />}
					label="CPU Usage"
					used={metrics.cpu.used}
					requested={metrics.cpu.requested}
					unit={metrics.cpu.unit}
					efficiency={metrics.cpu.percentage}
					color="blue"
				/>
				{/* Memory metrics */}
				<DropDownMetricCard
					icon={<HardDrive size={18} />}
					label="Memory Usage"
					used={metrics.memory.used}
					requested={metrics.memory.requested}
					unit={metrics.memory.unit}
					efficiency={metrics.memory.percentage}
					color="purple"
				/>

				{/* Walltime Metrics */}
				<DropDownMetricCard
					icon={<Clock size={18} />}
					label="Walltime"
					used={metrics.walltime.used}
					requested={metrics.walltime.requested}
					unit={metrics.walltime.unit}
					efficiency={metrics.walltime.percentage}
					color="green"
				/>

				{/* FS Metrics */}
				<DropDownMetricCard
					icon={<Database size={18} />}
					label="Storage"
					used={metrics.storage.used}
					requested={metrics.storage.requested}
					unit={metrics.storage.unit}
					efficiency={metrics.storage.percentage}
					color="orange"
				/>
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
