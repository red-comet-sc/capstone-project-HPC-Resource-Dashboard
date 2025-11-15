import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const RPieChart = ({ data, title, height = 300, showPercentage = true }) => {
	// Calculate the actual usage percentage using raw values
	const getUsagePercentage = () => {
		if (!data || data.length < 2) return 0;

		const usedValue = data[0].value; // Use raw value directly
		const requestedValue = data[1].value; // Use raw value directly

		if (requestedValue === 0 || isNaN(usedValue) || isNaN(requestedValue)) return 0;

		return (usedValue / requestedValue) * 100;
	};

	const usagePercentage = getUsagePercentage();

	// Transform data to show "requested but unused" instead of total requested
	const transformedData = React.useMemo(() => {
		if (!data || data.length < 2) return data;

		const usedValue = data[0].value;
		const requestedValue = data[1].value;
		const unusedValue = Math.max(0, requestedValue - usedValue);

		return [
			{
				...data[0], // Keep used data as is
			},
			{
				...data[1],
				value: unusedValue, // Show only the unused portion
				// Keep original name from data
			},
		];
	}, [data]);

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
			const transformedPayload = payload[0].payload;

			// Show the transformed data (unused value) for both segments
			return (
				<div className="bg-white border-8 border-white rounded-lg shadow-lg">
					<p className="font-semibold text-gray-900 text-sm">{transformedPayload.name}</p>
					<p className="text-sm text-gray-600">{transformedPayload.displayValue}</p>
				</div>
			);
		}
		return null;
	};

	if (!data || data.length === 0) {
		return (
			<div className="bg-white rounded-2xl shadow-md p-8">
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
						data={transformedData}
						cx="50%"
						cy="50%"
						labelLine={true}
						label={renderCustomLabel}
						outerRadius={height / 3.5}
						fill="#8884d8"
						dataKey="value"
					>
						{transformedData.map((entry, index) => (
							<Cell
								key={`cell-${index}`}
								fill={
									entry.color ||
									`hsl(${(index * 360) / transformedData.length}, 70%, 50%)`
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
