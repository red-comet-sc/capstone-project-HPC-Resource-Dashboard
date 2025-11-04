// frontend/src/components/GpuUsageLineChart.jsx
// GPU-specific wrapper using the reusable RLineGraph component

import React from "react";
import { Zap } from "lucide-react";
import RLineGraph from "./reusables/RLineGraph";
import { useGpuTimeSeries } from "../hooks/useGpuTimeSeries";

/**
 * GPU Usage Over Time Line Chart Component
 * Uses the reusable RLineGraph component
 */
const GpuUsageLineChart = ({ jobId, height = 400, showStats = true }) => {
	const { chartData, stats, loading, error, refetch } = useGpuTimeSeries(jobId);

	// Transform data to match RLineGraph expected format
	const transformedData = chartData.map((point) => ({
		time: point.time,
		value: point.gpuUsage,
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
			title="GPU Usage Over Time"
			valueLabel="GPU Usage"
			yAxisLabel="GPU Usage (%)"
			height={height}
			showStats={showStats}
			lineColor="#8b5cf6" // Purple color for GPU
			icon={Zap}
			emptyMessage="No GPU timeseries data found for this job."
		/>
	);
};

export default GpuUsageLineChart;
