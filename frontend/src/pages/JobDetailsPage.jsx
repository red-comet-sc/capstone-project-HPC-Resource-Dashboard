import React from "react";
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
import { useJobData } from "../hooks/useJobData";
import {
	getMetaStats,
	createAllMetricCards,
	createAllPieCharts,
	formatTimestamp,
} from "../utils/jobDataTransformers";

const JobDetailsPage = () => {
	const { id: jobId } = useParams();
	const { jobData, loading, error, refetch } = useJobData(jobId);

	let mainContent;
	let jobName = "404 Not Found";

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
		const { metaData, metaUnitData, suggestionData } = jobData;
		jobName = metaData.project_name || "404 Not Found";
		const rawMetrics = getMetaStats(metaData);
		const formattedMetrics = getMetaStats(metaUnitData);

		// Create pie chart data
		const charts = createAllPieCharts(rawMetrics, formattedMetrics);
		// Create metric cards
		const metricCards = createAllMetricCards(rawMetrics, formattedMetrics);

		mainContent = (
			<>
				{/* Header */}
				<div className="header-container">
					<div className="header-text-container">
						<div className="header-text">{jobName}</div>
					</div>
					<div className="header-info">
						<JobInfoSection metaData={metaData} />
					</div>
				</div>

				{/* Main Content */}
				<div className="main-content flex flex-col gap-8">
					{/* Metrics Cards */}
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						<RMetricCard {...metricCards.cpu} />
						<RMetricCard {...metricCards.memory} />
						<RMetricCard {...metricCards.time} />
						<RMetricCard {...metricCards.storage} />
					</div>

					{/* Charts */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<RPieChart {...charts.cpu} />
						<RPieChart {...charts.memory} />
						<RPieChart {...charts.time} />
						<RPieChart {...charts.storage} />
					</div>

					{/* Suggestions */}
					{suggestionData && <SuggestionCard suggestionData={suggestionData} />}
				</div>
			</>
		);
	}

	//! final render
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

			{/* Dynamic content */}
			{mainContent}
		</div>
	);
};

export default JobDetailsPage;
