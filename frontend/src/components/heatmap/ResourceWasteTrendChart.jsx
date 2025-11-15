import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
	getBarColor,
	calculatePlotDimensions,
	createYScale,
	generateYTicks,
} from "@/utils/chartUtils";
import WasteChartTooltip from "./WasteChartToolTip";
import { Info } from "lucide-react";

const ResourceWasteTrendChart = ({ jobData = [], title = "Resource Waste Trend" }) => {
	const containerRef = useRef(null);
	const navigate = useNavigate();
	const [dimensions, setDimensions] = useState({ width: 1200, height: 400 });
	const [hoveredBar, setHoveredBar] = useState(null);

	// Responsive sizing
	useEffect(() => {
		if (!containerRef.current) return;

		const resizeObserver = new ResizeObserver((entries) => {
			if (!entries[0]) return;
			const { width } = entries[0].contentRect;
			setDimensions({
				width: Math.max(width - 48, 400),
				height: 350,
			});
		});

		resizeObserver.observe(containerRef.current);
		return () => resizeObserver.disconnect();
	}, []);

	// Calculate dimensions
	const chartWidth = dimensions.width;
	const chartHeight = dimensions.height;
	const padding = { top: 60, right: 10, bottom: 60, left: 80 };
	const { plotWidth, plotHeight } = calculatePlotDimensions(chartWidth, chartHeight, padding);

	// Find max waste percentage
	const maxWaste = Math.max(...jobData.map((job, _) => job.total_waste_level || 0), 10);
	const scaleY = createYScale(maxWaste, plotHeight);
	const yTicks = generateYTicks(maxWaste, 6);

	// Bar width
	// const barWidth = Math.max(plotWidth / jobData.length - 2, 8);
	const barWidth = Math.max(Math.min(plotWidth / jobData.length - 2, 20), 4);
	const spacing = plotWidth / jobData.length;

	const handleBarClick = (jobId) => {
		navigate(`/job-explorer/${jobId}`);
	};

	return (
		<div ref={containerRef} className="card w-full">
			{/* Title */}
			<h2 className="text-lg font-semibold text-[var(--card-fg)] mb-4">{title}</h2>

			{/* Chart */}
			<div className="relative">
				<svg width={chartWidth} height={chartHeight}>
					{/* Y-axis grid lines */}
					{yTicks.map((tick, idx) => (
						<line
							key={`grid-${idx}`}
							x1={padding.left}
							y1={padding.top + scaleY(tick)}
							x2={chartWidth - padding.right}
							y2={padding.top + scaleY(tick)}
							stroke="#f1f5f9"
							strokeWidth="1"
							strokeDasharray="4 4"
						/>
					))}

					{/* Bars */}
					{jobData.map((job, idx) => {
						const x = padding.left + idx * spacing + (spacing - barWidth) / 2;
						// const wasteHeight = (job.total_waste_level / maxWaste) * plotHeight;
						const wasteHeight = Math.max(
							(job.total_waste_level / maxWaste) * plotHeight,
							2
						);
						const y = padding.top + plotHeight - wasteHeight;
						const isHovered = hoveredBar === idx;

						return (
							<rect
								key={job.job_id}
								x={x}
								y={y}
								width={barWidth}
								height={wasteHeight}
								fill={getBarColor(job.total_waste_level)}
								opacity={isHovered ? 1 : 0.7}
								className="transition-all duration-200"
								style={{ cursor: "pointer" }}
								onMouseEnter={() => setHoveredBar(idx)}
								onMouseLeave={() => setHoveredBar(null)}
								onClick={() => handleBarClick(job.job_id)}
							></rect>
						);
					})}

					{/* Y-axis */}
					<line
						x1={padding.left}
						y1={padding.top}
						x2={padding.left}
						y2={chartHeight - padding.bottom}
						stroke="#475569"
						strokeWidth="2"
					/>

					{/* X-axis */}
					<line
						x1={padding.left}
						y1={chartHeight - padding.bottom}
						x2={chartWidth - padding.right}
						y2={chartHeight - padding.bottom}
						stroke="#475569"
						strokeWidth="2"
					/>

					{/* Y-axis ticks and labels */}
					{yTicks.map((tick, idx) => (
						<g key={`y-tick-${idx}`}>
							<line
								x1={padding.left - 5}
								y1={padding.top + scaleY(tick)}
								x2={padding.left}
								y2={padding.top + scaleY(tick)}
								stroke="#64748b"
								strokeWidth="2"
							/>
							<text
								x={padding.left - 10}
								y={padding.top + scaleY(tick) + 4}
								textAnchor="end"
								fontSize="11"
								fill="#64748b"
								fontWeight="500"
							>
								{tick.toFixed(0)}
							</text>
						</g>
					))}

					{/* Axis labels */}
					<text
						x={chartWidth / 2}
						y={chartHeight - 20}
						textAnchor="middle"
						fontSize="13"
						fill="#475569"
						fontWeight="600"
					>
						Job ID
					</text>
					<text
						x={30}
						y={chartHeight / 2}
						textAnchor="middle"
						fontSize="13"
						fill="#475569"
						fontWeight="600"
						transform={`rotate(-90, 30, ${chartHeight / 2})`}
					>
						total_waste_pct
					</text>
				</svg>

				{/* tip div */}
				<div
					className="flex items-center gap-4 text-sm text-slate-600 mt-4 pt-4  bg-[var(--tip-bg-blue)] p-3 rounded-lg hover:bg-[var(--tip-bg-blue-hover)] transition-colors duration-300"
					style={{ marginLeft: "20px", marginRight: "20px", padding: "10px" }}
				>
					<div className="text-[var(--tip-icon-indigo)]">
						<Info size={20} />
					</div>
					<div className="text-left flex flex-col gap-1 text-[var(--tip-text-slate)]">
						<div className="font-semibold text-[var(--tip-title-slate)]">
							Total Waste Percentage
						</div>
						<div>
							Average waste across all resource types - CPU, Memory, Walltime, Storage
						</div>
						<div>Measures the proportion of requested resources that went unused</div>
						<div className="font-mono text-xs font-semibold bg-[var(--tip-formula-bg-white)] rounded border border-[var(--tip-formula-border-slate)]">
							total_waste_pct % = Avg[(1 - Allocated / Requested) * 100] for all
							metrics
						</div>
					</div>
				</div>

				{/* Custom Tooltip */}
				{hoveredBar !== null && jobData[hoveredBar] && (
					<WasteChartTooltip
						visible={true}
						x={padding.left + hoveredBar * spacing + spacing / 2}
						y={
							padding.top +
							plotHeight -
							(jobData[hoveredBar].total_waste_level / maxWaste) * plotHeight
						}
						job={jobData[hoveredBar]}
						chartWidth={chartWidth}
						chartHeight={chartHeight}
						padding={padding}
					/>
				)}
			</div>
		</div>
	);
};

export default ResourceWasteTrendChart;
