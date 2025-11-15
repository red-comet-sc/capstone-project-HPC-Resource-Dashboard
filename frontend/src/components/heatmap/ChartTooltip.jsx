import React from "react";

const ChartTooltip = ({ hoveredPoint, chartWidth, efficiencyThreshold, colorScheme }) => {
	if (!hoveredPoint) return null;

	const { job, x, y, type } = hoveredPoint;
	const efficiency = job.allocated / job.requested;

	const tooltipWidth = 250;
	const offset = 40;

	let tooltipX, tooltipY;

	// If point is in left half, show tooltip on right
	if (x < chartWidth / 2) {
		tooltipX = x + offset;
	} else {
		// If point is in right half, show tooltip on left
		tooltipX = x - tooltipWidth;
	}

	// Position tooltip above the point
	tooltipY = y - 100;

	// Ensure it doesn't go off screen
	tooltipX = Math.max(10, Math.min(tooltipX, chartWidth - tooltipWidth - 10));
	tooltipY = Math.max(10, tooltipY);

	return (
		<div
			style={{
				position: "absolute",
				left: tooltipX,
				top: tooltipY,
				backgroundColor: "var(--card-bg)",
				border: "1px solid #e2e8f0",
				borderRadius: "8px",
				padding: "12px 16px",
				boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
				pointerEvents: "none",
				zIndex: 1000,
				fontSize: "13px",
				minWidth: "200px",
			}}
		>
			{/* Header */}
			<div
				style={{
					fontWeight: "700",
					marginBottom: "8px",
					color: "var(--card-fg)",
					fontSize: "14px",
					borderBottom: "1px solid #e2e8f0",
					paddingBottom: "6px",
				}}
			>
				Job #{job.jobId}
			</div>

			{/* User and Queue Info */}
			{/* <div style={{ marginBottom: "4px", color: "#64748b" }}>
				<span style={{ fontWeight: "500" }}>User:</span> {job.user}
			</div>

			<div style={{ marginBottom: "6px", color: "#64748b" }}>
				<span style={{ fontWeight: "500" }}>Queue:</span> {job.queue}
			</div> */}

			{/* Resource Metrics Grid */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "1fr 1fr",
					gap: "8px",
					marginTop: "8px",
					paddingTop: "8px",
					// borderTop: "1px solid #e2e8f0",
				}}
			>
				<MetricDisplay
					label="Allocated"
					value={job.allocated_formatted}
					color={colorScheme.allocated}
				/>
				<MetricDisplay
					label="Requested"
					value={job.requested_formatted}
					color={colorScheme.requested}
				/>
			</div>

			{/* Efficiency Bar */}
			<EfficiencyBar
				efficiency={efficiency}
				efficiencyThreshold={efficiencyThreshold}
				colorScheme={colorScheme}
			/>

			{/* Timestamp */}
			<div style={{ color: "#94a3b8", fontSize: "11px", marginTop: "8px" }}>
				{job.timestamp}
			</div>
		</div>
	);
};

/**
 * Metric Display Component
 * Shows individual metric value with label
 */
const MetricDisplay = ({ label, value, color }) => (
	<div>
		<div style={{ fontSize: "11px", color: "#94a3b8", marginBottom: "2px" }}>{label}</div>
		<div
			style={{
				fontWeight: "600",
				color: color,
				fontSize: "15px",
			}}
		>
			{value}
		</div>
	</div>
);

/**
 * Efficiency Bar Component
 * Visual progress bar showing resource efficiency
 */
const EfficiencyBar = ({ efficiency, efficiencyThreshold, colorScheme }) => {
	const efficiencyPercent = efficiency * 100;
	const barColor =
		efficiency >= efficiencyThreshold ? colorScheme.efficient : colorScheme.inefficient;

	return (
		<div
			style={{
				marginTop: "10px",
				paddingTop: "8px",
				borderTop: "1px solid #e2e8f0",
			}}
		>
			<div style={{ fontSize: "11px", color: "#64748b", marginBottom: "2px" }}>
				Efficiency
			</div>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "8px",
				}}
			>
				<div
					style={{
						flex: 1,
						height: "6px",
						backgroundColor: "#e2e8f0",
						borderRadius: "3px",
						overflow: "hidden",
					}}
				>
					<div
						style={{
							height: "100%",
							width: `${efficiencyPercent}%`,
							backgroundColor: barColor,
							transition: "width 0.3s ease",
						}}
					/>
				</div>
				<span
					style={{
						fontWeight: "700",
						color: barColor,
					}}
				>
					{efficiencyPercent.toFixed(1)}%
				</span>
			</div>
		</div>
	);
};

export default ChartTooltip;
