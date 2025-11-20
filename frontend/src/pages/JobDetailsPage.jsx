import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import "../styles/JobDetailsPage.css";
import { MoveRight } from "lucide-react";

import JobInfoSection from "../components/jobDetailsPage/JobInfoSection";
import SuggestionCard from "../components/jobDetailsPage/SuggestionCard";
import RPieChart from "../components/reusables/RPieChart";
import RBreadCrumb from "../components/reusables/RBreadCrumb";
import RMetricCard from "../components/reusables/RMetricCard";
import RErrorDiv from "../components/reusables/RErrorDiv";
import NotFoundErrorDisplay from "../components/jobDetailsPage/NotFoundErrorDisplay";
import OtherMetricCards from "../components/jobDetailsPage/OtherMetricCards";
import TimeSeriesUpload from "../components/jobDetailsPage/TimeseriesUpload";
import GPUTimeSeriesUpload from "../components/jobDetailsPage/GpuTimeseriesUpload";
import CpuUsageLineChart from "../components/jobDetailsPage/CpuUsageLineChart";
import GpuUsageLineChart from "../components/jobDetailsPage/GpuUsageLineChart";
import { useJobData, useCpuTimeSeries, useGpuTimeSeries } from "../hooks/useJobData";
import {
	getMetaStats,
	createAllMetricCards,
	createAllPieCharts,
	formatTimestamp,
} from "../utils/jobDataTransformers";

const JobDetailsPage = () => {
	const { id: jobId } = useParams();
	const { jobData, loading, error, refetch } = useJobData(jobId);
	const {
		data: timeData,
		chartData,
		stats,
		loading: timeLoading,
		error: timeError,
		refetch: timeRefetch,
	} = useCpuTimeSeries(jobId);

	const {
		data: gpuTimeData,
		chartData: gpuChartData,
		stats: gpuStats,
		loading: gpuTimeLoading,
		error: gpuTimeError,
		refetch: gpuTimeRefetch,
	} = useGpuTimeSeries(jobId);

	// Check if time-series data exists (not loading, no error, and has data)
	const hasTimeLog = !timeLoading && !timeError && timeData && timeData.length > 0;
	const hasGPUTimeLog = !gpuTimeLoading && !gpuTimeError && gpuTimeData && gpuTimeData.length > 0;

	// console.log("hasTimeLog:", hasTimeLog, "timeData length:", timeData?.length);
	// console.log("hasGPUTimeLog:", hasGPUTimeLog, "gpuTimeData length:", gpuTimeData?.length);

	let mainContent;
	let jobName = "404 Not Found";

	// Handler for when upload completes successfully
	const handleUploadComplete = () => {
		// Refetch both job data and time-series data
		refetch();
		timeRefetch();
		gpuTimeRefetch();
	};

	//! Loading state
	if (loading) {
		mainContent = (
			<div className="flex justify-center items-center min-h-screen">
				<div className="text-center">
					<div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
					<p className="text-lg text-gray-600">Loading job details...</p>
				</div>
			</div>
		);
	}

	//! Error handling
	// Error state - Job not found (404)
	else if (error && error.includes("not found")) {
		mainContent = (
			<div className="h-screen flex flex-col items-center justify-center">
				<NotFoundErrorDisplay jobId={jobId} refetch={refetch} />
			</div>
		);
	}

	// Error state - Other errors
	else if (error) {
		mainContent = (
			<RErrorDiv
				title="Error Loading Job Data"
				message={error}
				variant="error"
				onRetry={refetch}
			>
				<div className="mt-3 text-sm text-gray-600">
					<p>If this problem persists, please contact support.</p>
				</div>
			</RErrorDiv>
		);
	}

	// Data validation
	else if (!jobData?.metaData) {
		mainContent = (
			<RErrorDiv
				title="No Data Available"
				message="Job data could not be loaded."
				variant="warning"
				onRetry={refetch}
			/>
		);
	}

	//! get data
	else {
		// Extract and transform data
		const { metaData, suggestionData } = jobData;
		jobName = metaData.project_name || "404 Not Found";
		const stats = getMetaStats(metaData);
		// console.log("metadata:", metaData);
		// console.log("stats:", stats);

		// Create pie chart data
		const charts = createAllPieCharts(stats);
		// console.log("charts:", charts);
		// Create metric cards
		const metricCards = createAllMetricCards(stats);
		// console.log("metricCards:", metricCards);

		mainContent = (
			<>
				{/* Header */}
				<div className="header-container">
					<div className="header-text-container flex justify-between items-center">
						<div className="header-text">{jobName}</div>
						{/* Only show upload button if no time-series data */}
						<div className="flex flex-col gap-2">
							{/* CPU time-series upload - show if no CPU data */}
							{!hasTimeLog && (
								<TimeSeriesUpload
									jobId={metaData.job_id}
									onUploadComplete={handleUploadComplete}
								/>
							)}
						</div>
					</div>
					<div className="header-info">
						<JobInfoSection metaData={metaData} />
					</div>
				</div>

				{/* Main Content */}
				<div className="main-content flex flex-col gap-8" style={{ marginTop: "10px" }}>
					{/* Other metrics */}
					<OtherMetricCards metaData={metaData} />

					<hr className="text-indigo-300/30" />

					{/* Metrics Cards */}
					{!metaData.gpu_stats?.ngpus ? (
						// Without GPU: 4 cards in one line
						<div className="grid grid-cols-2 md:grid-cols-4 2xl:grid-cols-4 gap-4">
							<RMetricCard {...metricCards.cpu} />
							<RMetricCard {...metricCards.memory} />
							<RMetricCard {...metricCards.time} />
							<RMetricCard {...metricCards.storage} />
						</div>
					) : !metaData.gpu_mem_stats?.used_bytes ? (
						// With GPU stats only: 2+3 layout
						<div className="grid gap-4">
							<div className="grid grid-cols-2 gap-4">
								<RMetricCard {...metricCards.cpu} />
								{/* <RMetricCard {...metricCards.gpu} /> */}
								<div className="card gap-1 text-sm">
									<div className="text-xs text-gray-500">GPU Stats</div>
									<div>
										GPUs Count:{" "}
										<span className="font-semibold text-base">
											{metaData.gpu_stats.ngpus}
										</span>
									</div>
									<div>
										GPU Utilization:{" "}
										<span className="font-semibold text-base">
											{metaData.gpu_stats.pct}%
										</span>
									</div>
								</div>
							</div>
							<div className="grid grid-cols-3 gap-4">
								<RMetricCard {...metricCards.memory} />
								<RMetricCard {...metricCards.time} />
								<RMetricCard {...metricCards.storage} />
							</div>
						</div>
					) : (
						// With GPU and mem: 3+3 layout
						<div className="grid gap-4">
							<div className="grid grid-cols-3 gap-4">
								<RMetricCard {...metricCards.cpu} />
								{/* <RMetricCard {...metricCards.gpu} /> */}
								<div className="card gap-1 text-sm">
									<div className="text-xs text-gray-500">GPU Stats</div>
									<div>
										GPUs Count:{" "}
										<span className="font-semibold text-base">
											{metaData.gpu_stats.ngpus}
										</span>
									</div>
									<div>
										GPU Utilization:{" "}
										<span className="font-semibold text-base">
											{metaData.gpu_stats.pct}%
										</span>
									</div>
								</div>
								<RMetricCard {...metricCards.gpu_mem} />
							</div>
							<div className="grid grid-cols-3 gap-4">
								<RMetricCard {...metricCards.memory} />
								<RMetricCard {...metricCards.time} />
								<RMetricCard {...metricCards.storage} />
							</div>
						</div>
					)}

					{/* Charts */}
					<div className="grid gap-4 grid-cols-1 md:grid-cols-2 2xl:grid-cols-4">
						<RPieChart {...charts.cpu} />
						<RPieChart {...charts.memory} />
						<RPieChart {...charts.time} />
						<RPieChart {...charts.storage} />
					</div>

					<hr className="text-indigo-300/30" />

					{/* Line chart - Only show if data exists */}
					{hasTimeLog && <CpuUsageLineChart jobId={metaData.job_id} />}
					{metaData.gpu_stats != null && hasGPUTimeLog && (
						<GpuUsageLineChart jobId={metaData.job_id} />
					)}
					{hasTimeLog && <hr className="text-indigo-300/30" />}

					{/* Suggestions */}
					{suggestionData && <SuggestionCard suggestionData={suggestionData} />}
				</div>
			</>
		);
	}

	//! final render
	return (
		<div className="flex flex-col gap-3 w-full overflow-auto" style={{ paddingRight: "15px" }}>
			{/* Breadcrumb */}
			<RBreadCrumb
				items={[
					{ name: "Home", path: "/" },
					{ name: "Job Explorer", path: "/job-explorer" },
					{ name: jobName },
				]}
			/>

			{/* Dynamic content */}
			{mainContent}
		</div>
	);
};

export default JobDetailsPage;
