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
	transformMetaData,
	createPieChartData,
	formatTimestamp,
	PIE_CHART_COLORS,
} from "../utils/jobDataTransformers";

const JobDetailsPage = () => {
	const { id: jobId } = useParams();
	const { jobData, loading, error, refetch } = useJobData(jobId);

	// Loading state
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

	// Extract and transform data
	const { metaData, suggestionData } = jobData;
	const jobName = metaData.project_name || "Unknown Job";
	const metrics = transformMetaData(metaData);

	// Create pie chart data
	const charts = {
		cpu: createPieChartData(
			metrics.cpu.used,
			metrics.cpu.requested,
			"Average Used CPU Cores",
			"Requested CPU",
			PIE_CHART_COLORS.cpu
		),
		memory: createPieChartData(
			metrics.memory.used,
			metrics.memory.requested,
			"Actual Used Memory",
			"Requested Memory",
			PIE_CHART_COLORS.memory
		),
		time: createPieChartData(
			metrics.time.used,
			metrics.time.requested,
			"Actual Walltime",
			"Requested Walltime",
			PIE_CHART_COLORS.time
		),
		storage: createPieChartData(
			metrics.storage.used,
			metrics.storage.requested,
			"Actual File System Usage",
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
						used={metrics.cpu.used}
						requested={metrics.cpu.requested}
						threshold="60"
					/>
					<RMetricCard
						metric="Memory"
						used={metrics.memory.used}
						requested={metrics.memory.requested}
						threshold="60"
						isSize
					/>
					<RMetricCard
						metric="WallTime"
						used={metrics.time.used}
						requested={metrics.time.requested}
						threshold="60"
						isTime
					/>
					<RMetricCard
						metric="Storage"
						used={metrics.storage.used}
						requested={metrics.storage.requested}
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
