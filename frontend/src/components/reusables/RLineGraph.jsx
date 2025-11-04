// frontend/src/components/reusables/RLineGraph.jsx
// Reusable Line Graph component for any timeseries data

import React from "react";
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	Legend,
	ResponsiveContainer,
} from "recharts";
import { Activity, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";

/**
 * Custom tooltip for the chart
 */
const CustomTooltip = ({ active, payload, labelFormatter, valueFormatter, valueLabel }) => {
	if (active && payload && payload.length) {
		const data = payload[0].payload;
		return (
			<div
				className="bg-white rounded-lg shadow-lg flex flex-col gap-2"
				style={{ padding: "10px" }}
			>
				<p className="text-sm font-semibold text-gray-800">
					{labelFormatter ? labelFormatter(data) : data.formattedTime || data.time}
				</p>
				<p className="text-sm text-indigo-600">
					{valueLabel}:{" "}
					<span className="font-bold">
						{valueFormatter ? valueFormatter(data.value) : `${data.value.toFixed(2)}%`}
					</span>
				</p>
			</div>
		);
	}
	return null;
};

/**
 * Statistics card component
 */
const StatCard = ({ label, value, icon: Icon, color = "blue" }) => {
	const colorClasses = {
		blue: "bg-blue-50 text-blue-700 border-blue-200",
		green: "bg-green-50 text-green-700 border-green-200",
		orange: "bg-orange-50 text-orange-700 border-orange-200",
		red: "bg-red-50 text-red-700 border-red-200",
		purple: "bg-purple-50 text-purple-700 border-purple-200",
		gray: "bg-gray-50 text-gray-700 border-gray-200",
	};

	return (
		<div
			className={`flex items-center justify-center gap-4 rounded-lg  ${colorClasses[color]}`}
			style={{ padding: "10px" }}
		>
			{Icon && <Icon size={20} />}
			<div>
				<p className="text-xs font-medium opacity-80">{label}</p>
				<p className="text-lg font-bold">{value}</p>
			</div>
		</div>
	);
};

/**
 * Reusable Line Graph Component
 *
 * @param {Array} data - Array of data points with structure: [{ time, value, formattedTime, ...customFields }]
 * @param {Object} stats - Statistics object with { avg, max, min, count }
 * @param {boolean} loading - Loading state
 * @param {string} error - Error message
 * @param {Function} onRefresh - Callback for refresh button
 * @param {string} title - Chart title
 * @param {string} valueLabel - Label for the value (e.g., "CPU Usage", "GPU Usage")
 * @param {string} yAxisLabel - Label for Y axis (e.g., "Usage (%)")
 * @param {number} height - Chart height in pixels
 * @param {boolean} showStats - Whether to show statistics cards
 * @param {string} lineColor - Color for the line (hex or Tailwind color)
 * @param {Function} labelFormatter - Custom formatter for tooltip labels
 * @param {Function} valueFormatter - Custom formatter for tooltip values
 * @param {Object} icon - Icon component for the title
 * @param {string} emptyMessage - Message to show when no data
 */
const RLineGraph = ({
	data = [],
	stats = { avg: 0, max: 0, min: 0, count: 0 },
	loading = false,
	error = null,
	onRefresh = null,
	title = "Data Over Time",
	valueLabel = "Value",
	yAxisLabel = "Value",
	height = 400,
	showStats = true,
	lineColor = "#667EEA",
	labelFormatter = null,
	valueFormatter = null,
	icon: Icon = Activity,
	emptyMessage = "No data available",
	statsConfig = null, // Custom stats configuration
}) => {
	// Default stats configuration
	const defaultStatsConfig = [
		{ key: "avg", label: "Average", icon: Activity, color: "blue" },
		{ key: "max", label: "Maximum", icon: TrendingUp, color: "orange" },
		{ key: "min", label: "Minimum", icon: TrendingDown, color: "green" },
		{ key: "count", label: "Data Points", icon: null, color: "gray" },
	];

	const finalStatsConfig = statsConfig || defaultStatsConfig;

	// Loading state
	if (loading) {
		return (
			<div className="card border border-gray-200 p-6">
				<div className="flex items-center justify-center" style={{ height }}>
					<div className="text-center">
						<div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
						<p className="text-sm text-gray-600">Loading data...</p>
					</div>
				</div>
			</div>
		);
	}

	// Error state
	if (error) {
		return (
			<div className="card border border-red-200 p-6">
				<div className="flex flex-col items-center justify-center" style={{ height }}>
					<div className="text-center">
						{Icon && <Icon size={48} className="text-red-400 mx-auto mb-3" />}
						<h3 className="text-lg font-semibold text-gray-800 mb-2">
							Failed to Load Data
						</h3>
						<p className="text-sm text-gray-600 mb-4">{error}</p>
						{onRefresh && (
							<button
								onClick={onRefresh}
								className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
							>
								Retry
							</button>
						)}
					</div>
				</div>
			</div>
		);
	}

	// Empty state
	if (!data || data.length === 0) {
		return (
			<div className="card">
				<div className="flex flex-col items-center justify-center" style={{ height }}>
					{Icon && <Icon size={48} className="text-gray-400 mx-auto mb-3" />}
					<h3 className="text-lg font-semibold text-gray-800 mb-2">No Data Available</h3>
					<p className="text-sm text-gray-600">{emptyMessage}</p>
				</div>
			</div>
		);
	}

	return (
		<div className="card">
			{/* Header */}
			<div className="flex items-center justify-between" style={{ marginBottom: "15px" }}>
				<div className="flex items-center gap-2">
					{Icon && <Icon size={20} className="text-black" />}
					<h3 className="text-xl font-bold text-gray-800">{title}</h3>
				</div>
				{onRefresh && (
					<div
						onClick={onRefresh}
						className="flex items-center gap-2 rounded-md text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100/70 transition-colors duration-300 font-medium shadow-md shadow-indigo-100 cursor-pointer"
						style={{ padding: "10px" }}
					>
						<RefreshCw size={16} />
						Refresh
					</div>
				)}
			</div>

			{/* Statistics Cards */}
			{showStats && stats && (
				<div
					className={`grid grid-cols-2 md:grid-cols-${Math.min(
						finalStatsConfig.length,
						4
					)} gap-4`}
					style={{ marginBottom: "20px" }}
				>
					{finalStatsConfig.map((config) => {
						const value = stats[config.key];
						const formattedValue = config.formatter
							? config.formatter(value)
							: typeof value === "number" && config.key !== "count"
							? `${value}%`
							: value;

						return (
							<StatCard
								key={config.key}
								label={config.label}
								value={formattedValue}
								icon={config.icon}
								color={config.color}
							/>
						);
					})}
				</div>
			)}

			{/* Chart */}
			<ResponsiveContainer width="100%" height={height}>
				<LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
					<CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
					<XAxis
						dataKey="time"
						tick={{ fontSize: 12 }}
						stroke="#6b7280"
						angle={-45}
						textAnchor="end"
						height={80}
					/>
					<YAxis
						label={{
							value: yAxisLabel,
							angle: -90,
							position: "insideLeft",
							style: { fontSize: 12, fill: "#6b7280" },
						}}
						tick={{ fontSize: 12 }}
						stroke="#6b7280"
					/>
					<Tooltip
						content={
							<CustomTooltip
								labelFormatter={labelFormatter}
								valueFormatter={valueFormatter}
								valueLabel={valueLabel}
							/>
						}
					/>
					{/* <Legend wrapperStyle={{ fontSize: "14px" }} iconType="line" /> */}
					<Line
						type="monotone"
						dataKey="value"
						name={valueLabel}
						stroke={lineColor}
						strokeWidth={2}
						dot={{ r: 3, fill: lineColor }}
						activeDot={{ r: 5, fill: lineColor }}
					/>
				</LineChart>
			</ResponsiveContainer>

			{/* Footer Info */}
			<div className="text-xs text-gray-500 text-center" style={{ marginTop: "10px" }}>
				Showing {data.length} data points • Last updated: {new Date().toLocaleTimeString()}
			</div>
		</div>
	);
};

export default RLineGraph;
