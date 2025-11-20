import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getEfficiencyGreen, formatJobId } from "../../utils/chartUtils";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { Info } from "lucide-react";

const WasteHeatmap = ({ data, title = "Resource Waste Heatmap" }) => {
	const containerRef = useRef(null);
	const navigate = useNavigate();

	const [dimensions, setDimensions] = useState({ width: 1200, height: 400 });
	const [hoveredCell, setHoveredCell] = useState(null);

	// Responsive detection
	const isSmallScreen = useMediaQuery("(max-width: 768px)");
	const isMediumScreen = useMediaQuery("(max-width: 1024px)");

	// Responsive sizing
	useEffect(() => {
		if (!containerRef.current) return;

		const resizeObserver = new ResizeObserver((entries) => {
			if (!entries[0]) return;
			const { width } = entries[0].contentRect;
			setDimensions({
				width: Math.max(width - 48, 600),
				height: isSmallScreen ? 300 : 350,
			});
		});

		resizeObserver.observe(containerRef.current);
		return () => resizeObserver.disconnect();
	}, [isSmallScreen]);

	// --- FIXED: Error state now uses same card styling as main return ---
	if (!data || !data.jobs || !data.wastes || !data.values) {
		return (
			<div className="card w-full">
				<h2 className="text-lg font-semibold text-[var(--app-fg)] mb-4">{title}</h2>
				<div className="flex items-center justify-center h-48 text-slate-500">
					No data available
				</div>
			</div>
		);
	}

	const { jobs, values } = data;
	const wastes = ["CPU", "Memory", "Walltime", "Storage", "GPU"];

	// Chart dimensions
	const chartWidth = dimensions.width;
	const chartHeight = dimensions.height;

	// Adjust padding based on screen size
	const padding = {
		top: isSmallScreen ? 60 : 80,
		right: isSmallScreen ? 10 : isMediumScreen ? 20 : 40,
		bottom: isSmallScreen ? 50 : 100,
		left: isSmallScreen ? 60 : 100,
	};

	// --- FIX 1: Adjust available width based on legend presence ---
	const legendWidth = isSmallScreen ? 0 : 100; // Legend space is 100px
	const availableWidth = chartWidth - padding.left - padding.right - legendWidth;
	const availableHeight = chartHeight - padding.top - padding.bottom;

	// const minCellSize = isSmallScreen ? 35 : 40;
	const minCellSize = 40;
	const maxCellSize = 80; // Add a max size to prevent cells from being ridiculously wide
	const cellGap = isSmallScreen ? 2 : 4;

	// --- FIX 2: Correct cellWidth calculation to fill available space or use minCellSize for scrolling ---
	const idealCellWidth = (availableWidth - (jobs.length - 1) * cellGap) / jobs.length;

	// Logic:
	// 1. If we have many jobs (idealCellWidth < minCellSize), we MUST use minCellSize to maintain readability, forcing overflow.
	// 2. If we have few jobs (idealCellWidth > maxCellSize), we cap it at maxCellSize to prevent extreme cell width.
	// 3. Otherwise, use the idealCellWidth to perfectly fill the space.
	let cellWidth;
	if (idealCellWidth < minCellSize) {
		// Too many jobs: force minimum size, this will cause overflow
		cellWidth = minCellSize;
	} else {
		// Few jobs: use ideal width, capped at maxCellSize
		cellWidth = Math.min(idealCellWidth, maxCellSize);
	}

	// Set cellHeight based on available height (you can keep your existing logic for height)
	const cellHeight = Math.min(availableHeight / wastes.length, 40);

	// Calculate actual SVG width (might be wider than container)
	// Now, we calculate the required width based on the calculated cellWidth
	const minSvgWidth =
		padding.left + jobs.length * (cellWidth + cellGap) - cellGap + padding.right + legendWidth;
	const svgWidth = Math.max(chartWidth, minSvgWidth);
	const isOverflowing = svgWidth > chartWidth;
	// --- END FIXES ---

	// Handle cell click
	const handleCellClick = (jobId) => {
		navigate(`/job-explorer/${jobId}`);
	};

	return (
		<div ref={containerRef} className="card w-full">
			{/* Title */}
			<h2 className="text-lg font-semibold text-[var(--app-fg)] mb-4">{title}</h2>

			{/* Scrollable Chart */}
			<div
				className={`relative ${isOverflowing ? "overflow-x-auto" : ""}`}
				style={{
					// Force scrollbar to appear when overflowing
					overflowX: isOverflowing ? "scroll" : "visible",
				}}
			>
				{/* Scroll indicator for small screen */}
				{/* {isOverflowing && (
					<div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none z-10" />
				)} */}

				{/* FIX: Use svgWidth instead of chartWidth */}
				<svg width={svgWidth} height={chartHeight}>
					{/* Y-axis labels (Waste types) */}
					{wastes.map((waste, idx) => (
						<text
							key={`y-label-${idx}`}
							x={padding.left - 10}
							y={padding.top + idx * (cellHeight + cellGap) + cellHeight / 2 + 4}
							textAnchor="end"
							fontSize={isSmallScreen ? "10" : "12"}
							fill="#475569"
							fontWeight="500"
						>
							{waste}
						</text>
					))}

					{/* X-axis labels (Job IDs) */}
					{jobs.map((job, idx) => (
						<g key={`x-label-${idx}`}>
							<text
								x={padding.left + idx * (cellWidth + cellGap) + cellWidth / 2}
								y={padding.top + wastes.length * (cellHeight + cellGap) + 20}
								textAnchor="end"
								fontSize={isSmallScreen ? "8" : "10"}
								fill="#64748b"
								transform={`rotate(-45, ${
									padding.left + idx * (cellWidth + cellGap) + cellWidth / 2
								}, ${padding.top + wastes.length * (cellHeight + cellGap) + 20})`}
							>
								{formatJobId(job)}
							</text>
						</g>
					))}

					{/* Heatmap cells */}
					{wastes.map((waste, wasteIdx) => (
						<g key={`row-${wasteIdx}`}>
							{jobs.map((job, jobIdx) => {
								const value = values[wasteIdx][jobIdx];
								const x = padding.left + jobIdx * (cellWidth + cellGap);
								const y = padding.top + wasteIdx * (cellHeight + cellGap);
								const isHovered =
									hoveredCell?.wasteIdx === wasteIdx &&
									hoveredCell?.jobIdx === jobIdx;

								return (
									<rect
										key={`cell-${wasteIdx}-${jobIdx}`}
										x={x}
										y={y}
										width={cellWidth}
										height={cellHeight}
										fill={getEfficiencyGreen(value * 100)}
										stroke={isHovered ? "#1e293b" : "transparent"}
										strokeWidth={isHovered ? 2 : 0}
										rx="3"
										className="transition-all duration-150 cursor-pointer"
										onMouseEnter={() => setHoveredCell({ wasteIdx, jobIdx })}
										onMouseLeave={() => setHoveredCell(null)}
										onClick={() => handleCellClick(job)}
									/>
								);
							})}
						</g>
					))}

					{/* Vertical Legend (Conditional rendering is already handled) */}
					{!isSmallScreen && (
						<g transform={`translate(${svgWidth - 80}, ${padding.top})`}>
							<text x="0" y="-10" fontSize="11" fontWeight="600" fill="#475569">
								Waste Level
							</text>

							{/* Vertical Gradient bar */}
							<defs>
								<linearGradient
									id="heatmapGradientV"
									x1="0%"
									y1="100%"
									x2="0%"
									y2="0%"
								>
									<stop offset="0%" stopColor="#ecfdf5" />
									<stop offset="50%" stopColor="#10b981" />
									<stop offset="100%" stopColor="#064e3b" />
								</linearGradient>
							</defs>
							<rect
								x="0"
								y="0"
								width="15"
								height="100"
								fill="url(#heatmapGradientV)"
								stroke="#d1d5db"
								strokeWidth="1"
								rx="2"
							/>

							{/* Labels */}
							<text x="22" y="8" fontSize="9" fill="#64748b">
								High
							</text>
							<text x="22" y="54" fontSize="9" fill="#64748b">
								Medium
							</text>
							<text x="22" y="100" fontSize="9" fill="#64748b">
								Low
							</text>
						</g>
					)}
				</svg>

				{/* Tooltip */}
				{hoveredCell !== null && (
					<div
						className="absolute bg-slate-800 text-white rounded-md shadow-xl pointer-events-none z-50 transition-all duration-300 flex flex-col gap-1"
						style={{
							left: Math.min(
								padding.left +
									hoveredCell.jobIdx * (cellWidth + cellGap) +
									cellWidth / 2,
								svgWidth - 100 // Keep tooltip within bounds
							),
							top: padding.top + hoveredCell.wasteIdx * (cellHeight + cellGap) - 90,
							transform: "translateX(-50%)",
							padding: "10px",
						}}
					>
						<div className="text-xs font-semibold mb-1">
							#{jobs[hoveredCell.jobIdx]}
						</div>
						<div className="text-xs opacity-90 mb-1">
							{wastes[hoveredCell.wasteIdx]}
						</div>
						<div className="text-sm font-bold">
							{values[hoveredCell.wasteIdx][hoveredCell.jobIdx] !== 0
								? `${(
										values[hoveredCell.wasteIdx][hoveredCell.jobIdx] * 100
								  ).toFixed(1)}% Waste`
								: `No ${wastes[hoveredCell.wasteIdx]} used`}
						</div>

						{/* Tooltip arrow */}
						<div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-slate-800 rotate-45" />
					</div>
				)}
			</div>

			{/* Info Footer */}
			<div
				className="flex items-center gap-4 text-sm text-slate-600 pt-4 bg-[var(--tip-bg-emerald)] p-3 mx-5 rounded-lg hover:bg-[var(--tip-bg-emerald-hover)] transition-colors duration-300"
				style={{
					marginLeft: "20px",
					marginRight: "20px",
					padding: "10px",
					marginTop: "20px",
				}}
			>
				<div className="text-[var(--tip-icon-emerald)] flex-shrink-0">
					<Info size={20} />
				</div>
				<div className="text-left flex flex-col gap-1 text-[var(--tip-text-slate)]">
					<div className="font-semibold text-[var(--tip-title-slate)]">
						Waste Percentage
					</div>
					<div className="text-xs">
						Measures the proportion of requested resources that went unused
					</div>
					<div className="font-mono text-xs font-semibold bg-[var(--tip-formula-bg-white)] rounded border border-[var(--tip-formula-border-slate)]">
						waste_pct % = (1 - Allocated / Requested) * 100
					</div>
				</div>
			</div>
		</div>
	);
};

export default WasteHeatmap;
