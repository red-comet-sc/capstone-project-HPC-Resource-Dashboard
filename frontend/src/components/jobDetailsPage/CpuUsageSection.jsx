// frontend/src/components/jobDetailsPage/CpuUsageSection.jsx
// Conditional section that shows either upload button or CPU chart based on data availability

import React from "react";
import { Activity, Upload } from "lucide-react";
import CpuUsageLineChart from "./CpuUsageLineChart";
import TimeSeriesUpload from "./TimeseriesUpload";
import { useCpuTimeSeries } from "../../hooks/useJobData";

/**
 * Empty state with upload button
 */
const EmptyStateWithUpload = ({ jobId, onUploadComplete }) => {
	return (
		<div className="bg-white rounded-lg border border-gray-200 p-8">
			<div className="flex flex-col items-center justify-center text-center">
				<Activity size={48} className="text-gray-400 mb-4" />
				<h3 className="text-lg font-semibold text-gray-800 mb-2">
					No CPU Time-Series Data Available
				</h3>
				<p className="text-sm text-gray-600 mb-6 max-w-md">
					Upload your job's time-series log files to see detailed CPU usage over time and
					get performance insights.
				</p>

				{/* Upload Button */}
				<TimeSeriesUpload jobId={jobId} onUploadComplete={onUploadComplete} />

				<p className="text-xs text-gray-500 mt-4">Accepted formats: .log, .txt</p>
			</div>
		</div>
	);
};

/**
 * CPU Usage Section Component
 * Shows upload button when no data, shows chart when data exists
 */
const CpuUsageSection = ({ jobId, onUploadComplete }) => {
	const { chartData, loading, error } = useCpuTimeSeries(jobId, true);

	// Show loading state
	if (loading) {
		return (
			<div className="bg-white rounded-lg border border-gray-200 p-8">
				<div className="flex items-center justify-center">
					<div className="text-center">
						<div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-3"></div>
						<p className="text-sm text-gray-600">
							Checking for CPU time-series data...
						</p>
					</div>
				</div>
			</div>
		);
	}

	// If error or no data, show upload button
	if (error || !chartData || chartData.length === 0) {
		return <EmptyStateWithUpload jobId={jobId} onUploadComplete={onUploadComplete} />;
	}

	// If data exists, show the chart (hide upload button)
	return <CpuUsageLineChart jobId={jobId} height={400} showStats={true} />;
};

export default CpuUsageSection;
