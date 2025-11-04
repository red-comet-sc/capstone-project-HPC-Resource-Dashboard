import React from "react";

const JobDataPoints = ({
	data,
	padding,
	plotWidth,
	chartHeight,
	scaleY,
	hoveredPoint,
	selectedJobs,
	colorScheme,
	efficiencyThreshold,
	setHoveredPoint,
	setSelectedJobs,
}) => {
	const columnWidth = plotWidth / data.length;

	const getPointColor = (job, type) => {
		if (type === "requested") return colorScheme.requested;
		else {
			return colorScheme.allocated;
		}
	};

	const handleClick = (jobId) => {
		if (selectedJobs.includes(jobId)) {
			setSelectedJobs(selectedJobs.filter((id) => id !== jobId));
		} else {
			setSelectedJobs([...selectedJobs, jobId]);
		}
	};

	return (
		<g className="all-job-data-points">
			{data.map((job, index) => {
				const x = padding.left + index * columnWidth + columnWidth / 2;
				const yAllocated = padding.top + scaleY(job.allocated);
				const yRequested = padding.top + scaleY(job.requested);
				const efficiency = job.allocated / job.requested;
				const isHovered = hoveredPoint?.job.jobId === job.jobId;
				const isSelected = selectedJobs.includes(job.jobId);
				const pointRadius = isHovered ? 8 : 6;

				return (
					<g key={job.jobId}>
						<line
							x1={x}
							y1={yAllocated}
							x2={x}
							y2={yRequested}
							stroke={"#ced4da"}
							strokeWidth="2"
							opacity="0.6"
						/>

						<circle
							cx={x}
							cy={yAllocated}
							r={pointRadius}
							fill={colorScheme.allocated}
							stroke="white"
							strokeWidth="2"
							style={{ cursor: "pointer", transition: "all 0.2s ease" }}
							onMouseEnter={() =>
								setHoveredPoint({ type: "allocated", job, x, y: yAllocated })
							}
							onMouseLeave={() => setHoveredPoint(null)}
							onClick={() => handleClick(job.jobId)}
						/>

						<circle
							cx={x}
							cy={yRequested}
							r={pointRadius}
							fill={colorScheme.requested}
							stroke="white"
							strokeWidth="2"
							style={{ cursor: "pointer", transition: "all 0.2s ease" }}
							onMouseEnter={() =>
								setHoveredPoint({ type: "requested", job, x, y: yRequested })
							}
							onMouseLeave={() => setHoveredPoint(null)}
						/>

						{/* show x label */}
						{(index % 3 === 0 || isSelected) && (
							<text
								x={x}
								y={chartHeight - padding.bottom + 20}
								textAnchor="middle"
								fontSize="11"
								fill={isSelected ? "#1e293b" : "#64748b"}
								fontWeight={isSelected ? "600" : "400"}
							>
								{job.jobId}
							</text>
						)}
					</g>
				);
			})}
		</g>
	);
};

export default JobDataPoints;
