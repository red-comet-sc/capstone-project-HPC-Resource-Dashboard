// frontend/src/components/CpuUsageLineChart.jsx
// CPU-specific wrapper using the reusable RLineGraph component

import React from "react";
import { Cpu } from "lucide-react";
import RLineGraph from "../reusables/RLineGraph";
import { useCpuTimeSeries } from "../../hooks/useJobData";

/**
 * CPU Usage Over Time Line Chart Component
 * Uses the reusable RLineGraph component
 */
const CpuUsageLineChart = ({ jobId, height = 400, showStats = true }) => {
	const { chartData, stats, loading, error, refetch } = useCpuTimeSeries(jobId);

	// Transform data to match RLineGraph expected format
	const transformedData = chartData.map((point) => ({
		time: point.time,
		value: point.cpuUsage,
		formattedTime: point.formattedTime,
		timestamp: point.timestamp,
	}));

	return (
		<RLineGraph
			data={transformedData}
			stats={stats}
			loading={loading}
			error={error}
			onRefresh={refetch}
			title="CPU Usage Over Time"
			valueLabel="CPU Usage"
			yAxisLabel="CPU Usage (%)"
			height={height}
			showStats={showStats}
			lineColor="#667EEA"
			icon={Cpu}
			emptyMessage="No CPU timeseries data found for this job."
		/>
	);
};

export default CpuUsageLineChart;
