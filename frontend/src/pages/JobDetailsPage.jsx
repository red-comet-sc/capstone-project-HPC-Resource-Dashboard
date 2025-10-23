import React from "react";
import { useParams } from "react-router-dom";
import "../styles/JobDetailsPage.css";
import { MoveRight } from "lucide-react";

import SuggestionCard from "../components/SuggestionCard";
import RPieChart from "../components/reusables/RPieChart";
import RBreadCrumb from "../components/reusables/RBreadCrumb";
import RMetricCard from "../components/reusables/RMetricCard";
import RErrorDiv from "../components/reusables/RErrorDiv";
import NotFoundErrorDisplay from "../components/jobDetailsPage/NotFoundErrorDisplay";
import { useJobData } from "../hooks/useJobData";
import {
	getMetaStats,
	createPieChartData,
	formatTimestamp,
	PIE_CHART_COLORS,
} from "../utils/jobDataTransformers";

const JobDetailsPage = () => {
	const { id: jobId } = useParams();
	const { jobData, loading, error, refetch } = useJobData(jobId);

	//! Loading state
	if (loading) {
		return (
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
	if (error && error.includes("not found")) {
		return <NotFoundErrorDisplay jobId={jobId} refetch={refetch} />;
	}

	// Error state - Other errors
	if (error) {
		return (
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
	if (!jobData?.metaData) {
		return (
			<RErrorDiv
				title="No Data Available"
				message="Job data could not be loaded."
				variant="warning"
				onRetry={refetch}
			/>
		);
	}

	//! get data
	// Extract and transform data
	const { metaData, metaUnitData, suggestionData } = jobData;
	const jobName = metaData.project_name || "Default Job Name";
	const rawMetrics = getMetaStats(metaData);
	const formattedMetrics = getMetaStats(metaUnitData);

	// Create pie chart data
	const charts = {
		cpu: createPieChartData(
			rawMetrics.cpu.used,
			formattedMetrics.cpu.used,
			"Average Used CPU Cores",
			rawMetrics.cpu.requested,
			formattedMetrics.cpu.requested,
			"Requested CPU",
			PIE_CHART_COLORS.cpu
		),
		memory: createPieChartData(
			rawMetrics.memory.used,
			formattedMetrics.memory.used,
			"Actual Used Memory",
			rawMetrics.memory.requested,
			formattedMetrics.memory.requested,
			"Requested Memory",
			PIE_CHART_COLORS.memory
		),
		time: createPieChartData(
			rawMetrics.time.used,
			formattedMetrics.time.used,
			"Actual Walltime",
			rawMetrics.time.requested,
			formattedMetrics.time.requested,
			"Requested Walltime",
			PIE_CHART_COLORS.time
		),
		storage: createPieChartData(
			rawMetrics.storage.used,
			formattedMetrics.storage.used,
			"Actual File System Usage",
			rawMetrics.storage.requested,
			formattedMetrics.storage.requested,
			"Requested Storage",
			PIE_CHART_COLORS.storage
		),
	};

	return (
		<div className="flex flex-col gap-3 w-full overflow-auto">
			{/* Breadcrumb */}
			<RBreadCrumb
				items={[
					{ name: "Home", path: "/" },
					{ name: "Job Explorer", path: "/job-explorer" },
					{ name: jobName },
				]}
			/>

			{/* Header */}
			<div className="header-container">
				<div className="header-text-container">
					<div className="header-text">{jobName}</div>
				</div>
				<div className="header-info">
					<p className="p-info">
						<b>Job ID</b>: #{metaData.job_id || "N/A"} / <b>Job Script</b>:{" "}
						{metaData.job_script || "N/A"}
					</p>
					<p className="p-info">
						<b>Project</b>: {metaData.project || "N/A"} / <b>Group</b>:{" "}
						{metaData.group || "N/A"} / <b>User</b>: {metaData.job_owner || "N/A"}
					</p>
					<p className="p-info">
						<b>Start Time</b>: {formatTimestamp(metaData.start_time)}
					</p>
				</div>
			</div>

			{/* Main Content */}
			<div className="main-content flex flex-col gap-8">
				{/* Metrics Cards */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
					<RMetricCard
						metric="CPU Cores"
						usedRaw={rawMetrics.cpu.used}
						usedFormatted={formattedMetrics.cpu.used}
						requestedRaw={rawMetrics.cpu.requested}
						requestedFormatted={formattedMetrics.cpu.requested}
						threshold="60"
					/>
					<RMetricCard
						metric="Memory"
						usedRaw={rawMetrics.memory.used}
						usedFormatted={formattedMetrics.memory.used}
						requestedRaw={rawMetrics.memory.requested}
						requestedFormatted={formattedMetrics.memory.requested}
						threshold="60"
					/>
					<RMetricCard
						metric="WallTime"
						usedRaw={rawMetrics.time.used}
						usedFormatted={formattedMetrics.time.used}
						requestedRaw={rawMetrics.time.requested}
						requestedFormatted={formattedMetrics.time.requested}
						threshold="60"
					/>
					<RMetricCard
						metric="Storage"
						usedRaw={rawMetrics.storage.used}
						usedFormatted={formattedMetrics.storage.used}
						requestedRaw={rawMetrics.storage.requested}
						requestedFormatted={formattedMetrics.storage.requested}
						threshold="60"
						isSize
					/>
				</div>

				{/* Charts */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<RPieChart data={charts.cpu} title="CPU Allocated / Requested" />
					<RPieChart data={charts.memory} title="Memory Allocated / Requested" isSize />
					<RPieChart data={charts.time} title="Walltime Allocated / Requested" isTime />
					<RPieChart data={charts.storage} title="Storage Allocated / Requested" isSize />
				</div>

				{/* Suggestions */}
				{suggestionData && <SuggestionCard suggestionData={suggestionData} />}
			</div>
		</div>
	);
};

export default JobDetailsPage;
