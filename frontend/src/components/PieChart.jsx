import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

const ReusablePieChart = ({ data, title, height = 300, showPercentage = true, className = "" }) => {
	const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
		if (!showPercentage) return null;

		const RADIAN = Math.PI / 180;
		const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
		const x = cx + radius * Math.cos(-midAngle * RADIAN);
		const y = cy + radius * Math.sin(-midAngle * RADIAN);

		return (
			<text
				x={x}
				y={y}
				fill="white"
				textAnchor={x > cx ? "start" : "end"}
				dominantBaseline="central"
				className="font-semibold text-sm"
			>
				{`${(percent * 100).toFixed(1)}%`}
			</text>
		);
	};

	const DefaultTooltip = ({ active, payload }) => {
		if (active && payload && payload.length) {
			const data = payload[0];
			return (
				<div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
					<p className="font-semibold text-gray-900">{data.name}</p>
					<p className="text-sm text-gray-600">
						{typeof data.value === "number" ? data.value.toFixed(2) : data.value}
						{data.percent && ` (${(data.percent * 100).toFixed(1)}%)`}
					</p>
				</div>
			);
		}
		return null;
	};

	if (!data || data.length === 0) {
		return (
			<div className={`bg-white rounded-2xl shadow-md p-8 ${className}`}>
				<p className="text-gray-600 text-center">No data available</p>
			</div>
		);
	}

	return (
		<div className={`bg-white w-full rounded-2xl shadow-md p-8 ${className}`}>
			{title && <h3 className="text-2xl font-bold text-gray-900 mb-6">{title}</h3>}

			<ResponsiveContainer width="100%" height={height}>
				<PieChart>
					<Pie
						data={data}
						cx="50%"
						cy="50%"
						labelLine={false}
						label={renderCustomLabel}
						outerRadius={height / 3}
						fill="#8884d8"
						dataKey="value"
					>
						{data.map((entry, index) => (
							<Cell
								key={`cell-${index}`}
								fill={
									entry.color || `hsl(${(index * 360) / data.length}, 70%, 50%)`
								}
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

export default ReusablePieChart;
