import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { parseSizeToBytes, parseTimeToSeconds } from "../../utils/valueFormatter";

const RPieChart = ({
	data,
	title,
	height = 300,
	showPercentage = true,
	isTime = false,
	isSize = false,
}) => {
	// Helper function to parse value based on type
	const parseValue = (value) => {
		if (isTime) {
			return parseTimeToSeconds(value);
		} else if (isSize) {
			return parseSizeToBytes(value);
		} else {
			return parseFloat(value);
		}
	};

	// Calculate the actual usage percentage
	const getUsagePercentage = () => {
		if (!data || data.length < 2) return 0;

		const usedValue = parseValue(data[0].displayValue);
		console.log("usedValue:", usedValue);
		const requestedValue = parseValue(data[1].displayValue);
		console.log("requestedValue:", requestedValue);

		if (requestedValue === 0 || isNaN(usedValue) || isNaN(requestedValue)) return 0;

		return (usedValue / requestedValue) * 100;
	};

	const usagePercentage = getUsagePercentage();

	const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, index }) => {
		if (!showPercentage || index !== 0) return null;

		const RADIAN = Math.PI / 180;
		const radius = outerRadius + 30;
		const x = cx + radius * Math.cos(-midAngle * RADIAN);
		const y = cy + radius * Math.sin(-midAngle * RADIAN);

		return (
			<text
				x={x}
				y={y}
				fill="#374151"
				textAnchor={x > cx ? "start" : "end"}
				dominantBaseline="central"
				className="font-semibold text-sm"
			>
				{`${usagePercentage.toFixed(2)}%`}
			</text>
		);
	};

	const DefaultTooltip = ({ active, payload }) => {
		if (active && payload && payload.length) {
			const originalData = payload[0].payload;
			return (
				<div className="bg-white border-8 border-white rounded-lg shadow-lg ">
					<p className="font-semibold text-gray-900 text-sm">{originalData.name}</p>
					<p className="text-sm text-gray-600">{originalData.displayValue}</p>
				</div>
			);
		}
		return null;
	};

	if (!data || data.length === 0) {
		return (
			<div className={`bg-white rounded-2xl shadow-md p-8 `}>
				<p className="text-gray-600 text-center">No data available</p>
			</div>
		);
	}

	return (
		<div className="card gap-2">
			{title && <h3 className="text-xl font-bold text-gray-900">{title}</h3>}

			<ResponsiveContainer width="100%" height={height}>
				<PieChart>
					<Pie
						data={data}
						cx="50%"
						cy="50%"
						labelLine={true}
						label={renderCustomLabel}
						outerRadius={height / 3.5}
						fill="#8884d8"
						dataKey="value"
					>
						{data.map((entry, index) => (
							<Cell
								key={`cell-${index}`}
								fill={
									entry.color || `hsl(${(index * 360) / data.length}, 70%, 50%)`
								}
								stroke={entry.color}
								strokeWidth={index === 0 ? 2 : 0}
							/>
						))}
					</Pie>
					<Tooltip content={<DefaultTooltip />} />
					<Legend
						verticalAlign="bottom"
						height={36}
						formatter={(value, entry) => (
							<span className="text-sm font-medium text-gray-700">{value}</span>
						)}
					/>
				</PieChart>
			</ResponsiveContainer>
		</div>
	);
};

export default RPieChart;
