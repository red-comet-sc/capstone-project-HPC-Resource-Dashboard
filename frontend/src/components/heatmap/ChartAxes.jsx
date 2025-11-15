import React from "react";

const ChartAxes = ({
	chartWidth,
	chartHeight,
	padding,
	plotHeight,
	yTicks,
	scaleY,
	textY,
	metricUnit = "",
}) => {
	return (
		<g className="chart-axes">
			<line
				x1={padding.left}
				y1={padding.top}
				x2={padding.left}
				y2={chartHeight - padding.bottom}
				stroke="#475569"
				strokeWidth="2"
			/>
			<line
				x1={padding.left}
				y1={chartHeight - padding.bottom}
				x2={chartWidth - padding.right}
				y2={chartHeight - padding.bottom}
				stroke="#475569"
				strokeWidth="2"
			/>

			{yTicks.map((tick, index) => (
				<g key={`y-tick-${index}`}>
					{/* Y axis */}
					<line
						x1={padding.left}
						y1={padding.top}
						x2={padding.left}
						y2={chartHeight - padding.bottom}
						stroke="#64748b"
						strokeWidth="2"
					/>
					{/* Y axis tick label */}
					<text
						x={padding.left - 10}
						y={padding.top + scaleY(tick.value) + 4}
						textAnchor="end"
						fontSize="11"
						fill="#64748b"
						fontWeight="500"
					>
						{tick.label || tick.value}
					</text>
				</g>
			))}

			<text
				x={chartWidth / 2}
				y={chartHeight - 20}
				textAnchor="middle"
				fontSize="13"
				fill="#475569"
				fontWeight="600"
			>
				Job Name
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
				{textY || "Resource"}
			</text>
		</g>
	);
};

export default ChartAxes;
