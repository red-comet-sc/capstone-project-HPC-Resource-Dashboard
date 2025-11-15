// components/chart-parts/WasteChartTooltip.jsx
import React from "react";
import { getEfficiencyColorHR } from "../../utils/chartUtils";

const WasteChartTooltip = ({ visible, x, y, job, chartWidth, chartHeight, padding }) => {
	if (!visible || !job) return null;

	// Smart positioning to keep tooltip within bounds
	const tooltipWidth = 220;
	const tooltipHeight = 100;

	// Horizontal positioning
	let tooltipX = x;
	if (x + tooltipWidth > chartWidth - padding.right) {
		// Too far right, show on left of bar
		tooltipX = x - tooltipWidth - 10;
	} else {
		// Show on right of bar
		tooltipX = x + 10;
	}

	// Vertical positioning
	let tooltipY = y - tooltipHeight / 2;
	if (tooltipY < padding.top) {
		tooltipY = padding.top + 10;
	} else if (tooltipY + tooltipHeight > chartHeight - padding.bottom) {
		tooltipY = chartHeight - padding.bottom - tooltipHeight - 10;
	}

	// Ensure minimum bounds
	tooltipX = Math.max(padding.left + 10, Math.min(tooltipX, chartWidth - tooltipWidth - 10));
	tooltipY = Math.max(10, tooltipY);

	return (
		<div
			className="absolute bg-[var(--card-bg)] border border-gray-200 rounded-md shadow-xl pointer-events-none z-50 transition-all duration-300 flex flex-col gap-2 text-left"
			style={{
				left: `${tooltipX}px`,
				top: `${tooltipY}px`,
				width: `${tooltipWidth}px`,
				padding: "10px",
			}}
		>
			{/* Header */}
			<div className="px-3 py-2 rounded-t-lg">
				<div className="font-semibold text-[var(--app-fg)] text-sm truncate">
					Job #{job.job_id}
				</div>
			</div>

			<hr className="text-gray-200" />

			{/* Content */}
			<div className="flex flex-col gap-2">
				{/* Waste Level */}
				<div className="flex items-center justify-between">
					<span className="text-xs text-[var(--app-fg)]">Waste Level:</span>
					<div className="flex items-center gap-2">
						<div className="h-2 w-16 bg-gray-200 rounded-full overflow-hidden">
							<div
								className="h-full rounded-full"
								style={{
									width: `${Math.min(job.total_waste_level, 100)}%`,
									backgroundColor: getEfficiencyColorHR(job.total_waste_level),
								}}
							/>
						</div>
						<span
							className="text-sm font-bold"
							style={{ color: getEfficiencyColorHR(job.total_waste_level) }}
						>
							{job.total_waste_level.toFixed(1)}%
						</span>
					</div>
				</div>

				<hr className="text-gray-200" />

				{/* Status indicator */}
				<div className="flex items-center gap-2 border-gray-100">
					<div
						className={`w-2 h-2 rounded-full ${
							job.total_waste_level > 70
								? "bg-red-500"
								: job.total_waste_level > 40
								? "bg-orange-500"
								: "bg-green-500"
						}`}
					/>
					<span className="text-xs text-[var(--app-fg)]">
						{job.total_waste_level > 70
							? "High waste"
							: job.total_waste_level > 40
							? "Moderate waste"
							: "Low waste"}
					</span>
				</div>

				<hr className="text-gray-200" />

				<div className="text-xs text-indigo-600">Click on the bar to view details</div>
			</div>
		</div>
	);
};

export default WasteChartTooltip;
