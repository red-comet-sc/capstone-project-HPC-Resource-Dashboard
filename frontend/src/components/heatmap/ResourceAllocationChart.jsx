import { React, useRef, useMemo, useEffect, useState } from "react";
import { useHoverState, useJobSelection, useJobStatistics } from "../../hooks/useChartHooks";
import {
	calculatePlotDimensions,
	createYScale,
	generateYTicksAuto,
	DEFAULT_COLOR_SCHEME,
} from "../../utils/chartUtils";
import JobDataPoints from "./JobDataPoints";
import ChartAxes from "./ChartAxes";
import ChartLegend from "./ChartLegend";
import ChartTooltip from "./ChartTooltip";

const ResourceAllocationChart = ({
	jobData,
	title = "Resource Requested VS Allocated",
	textY,
	chartMatric = "",
	aspectRatio = 3,
	efficiencyThreshold = 0.8,
	colorScheme = DEFAULT_COLOR_SCHEME,
}) => {
	const containerRef = useRef(null);
	const [dimensions, setDimensions] = useState({ width: 1200, height: 400 });

	// responsive size handler
	useEffect(() => {
		if (!containerRef.current) return;
		const resizeObserver = new ResizeObserver((entries) => {
			if (!entries[0]) return;
			const { width } = entries[0].contentRect;
			setDimensions({
				width: Math.max(width, 400),
				height: Math.max(width / aspectRatio, 300),
			});
		});
		resizeObserver.observe(containerRef.current);

		return () => resizeObserver.disconnect();
	}, [aspectRatio]);

	const { hoveredPoint, handleHover, handleLeave } = useHoverState();
	const { selectedJobs, setSelectedJobs } = useJobSelection();

	// --- FIXED: Handle empty/missing data properly instead of generating sample data ---
	const data = useMemo(() => {
		// If no data provided, return empty array (will show "no data" state)
		if (!jobData || !Array.isArray(jobData) || jobData.length === 0) {
			return [];
		}
		return jobData;
	}, [jobData]);

	const stats = useJobStatistics(data);

	// use responsive dimensions
	const chartWidth = dimensions.width;
	const chartHeight = dimensions.height;
	const padding = {
		top: 80,
		left: 110,
		bottom: 80,
		right: 50,
	};
	const { plotWidth, plotHeight } = calculatePlotDimensions(chartWidth, chartHeight, padding);
	const scaleY = createYScale(stats.maxValue, plotHeight);
	const yTicks = generateYTicksAuto(stats.maxValue, 6, chartMatric);

	// --- FIXED: Show "No data available" when data is empty OR stats are invalid ---
	if (data.length === 0 || !Number.isFinite(stats.maxValue) || stats.maxValue === 0) {
		return (
			<div
				ref={containerRef}
				className="w-full flex flex-col justify-center items-center relative"
			>
				<div className="text-lg font-semibold mb-4">{title}</div>
				<div className="flex items-center justify-center h-48 text-slate-500">
					No data available
				</div>
			</div>
		);
	}

	return (
		<div
			ref={containerRef}
			className=" w-full flex flex-col justify-center items-center relative"
		>
			<div className="text-lg font-semibold">{title}</div>

			<div>
				<svg width={chartWidth} height={chartHeight}>
					<defs>
						<pattern
							id="grid"
							width={plotWidth / data.length}
							height={plotHeight / 5}
							patternUnits="userSpaceOnUse"
						>
							<path
								d={`M ${plotWidth / data.length} 0 L 0 0 0 ${plotHeight / 5}`}
								fill="none"
								stroke="#e2e8f0"
								strokeWidth="0.5"
							/>
						</pattern>
					</defs>
					<rect
						x={padding.left}
						y={padding.top}
						width={plotWidth}
						height={plotHeight}
						fill="url(#grid)"
					/>

					<JobDataPoints
						data={data}
						padding={padding}
						plotWidth={plotWidth}
						chartHeight={chartHeight}
						scaleY={scaleY}
						hoveredPoint={hoveredPoint}
						selectedJobs={selectedJobs}
						colorScheme={colorScheme}
						efficiencyThreshold={efficiencyThreshold}
						setHoveredPoint={handleHover}
						setSelectedJobs={setSelectedJobs}
					/>
					<ChartAxes
						chartWidth={chartWidth}
						chartHeight={chartHeight}
						padding={padding}
						plotHeight={plotHeight}
						yTicks={yTicks}
						scaleY={scaleY}
						textY={textY}
					/>
				</svg>

				<ChartTooltip
					hoveredPoint={hoveredPoint}
					chartWidth={chartWidth}
					efficiencyThreshold={efficiencyThreshold}
					colorScheme={colorScheme}
				/>
				<ChartLegend colorScheme={colorScheme} efficiencyThreshold={efficiencyThreshold} />
			</div>
		</div>
	);
};

export default ResourceAllocationChart;
