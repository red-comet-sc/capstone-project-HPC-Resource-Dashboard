import React, { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { Download, AlertTriangle, X, ChevronRight, Home } from "lucide-react";
import "../styles/JobDetailsPage.css";

import MetricsCards from "../components/MetricsCards";
import LineChart from "../components/LineChart";
import ResourceWasteAnalysisCard from "../components/ResourceWasteAnalysisCard";
import SuggestionCard from "../components/SuggestionCard";
import MemoryPieChart from "../components/MemoryPieChart";
import ReusablePieChart from "../components/PieChart";
import IOCard from "../components/IOCard";
import RBreadCrumb from "../components/RBreadCrumb";

const JobDetailsPage = () => {
	const jobSampleData = {
		jobId: "H50844809",
		jobName: "Climate_Simulation_v2.3",
		jobScript: "job_tests.py",
		project: "fy59",
		group: "fy59",
		user: "ag7549",
		completionTime: "2025-09-25 20:56:17",
		status: "Completed",
	};

	// get id and project name from URL and Navigation state
	// TODO: change back to extract from URL or State
	const { id } = useParams();
	if (location.state) {
		console.log("Got nav state successfully, state:", location.state);
	} else {
		console.log("No state passed on :(");
	}
	const { jobResult, projectName } = location.state || {};

	const [jobData, setJobData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const jobId = id || jobResult?.job_id || jobResult?.id;
	const jobName = projectName || "HPC_Job";

	// fetch data
	useEffect(() => {
		const fetchAllData = async () => {
			try {
				const [wasteRes, memoryRes, suggestionRes, metaRes] = await Promise.all([
					fetch(`http://localhost:8000/jobs/${jobId}/resource-waste-analysis`),
					fetch(`http://localhost:8000/jobs/${jobId}/memory-usage`),
					fetch(`http://localhost:8000/jobs/${jobId}/optimization-suggestions`),
					fetch(`http://localhost:8000/jobs/${jobId}/metadata?formatted=true`),
				]);
				const [wasteData, memoryData, suggestionData, metaData] = await Promise.all([
					wasteRes.json(),
					memoryRes.json(),
					suggestionRes.json(),
					metaRes.json(),
				]);

				setJobData({ wasteData, memoryData, suggestionData, metaData });
			} catch (e) {
				setError(e.message);
			} finally {
				setLoading(false);
			}
		};

		if (jobId) {
			fetchAllData();
		}
	}, [jobId]);

	if (loading) return <div>Loading job details...</div>;

	// handle data
	const memoryPieData = [
		{
			name: "Used Memory",
			value: parseFloat(jobData.memoryData.used_memory_gb),
			color: "rgb(134, 114, 243)",
		},
		{
			name: "Requested Memory",
			value: parseFloat(jobData.memoryData.requested_memory_gb),
			color: "rgb(177, 169, 240)",
		},
	];
	const CPUPieData = [
		{
			name: "Average Used CPU Cores",
			value: parseFloat(jobData.metaData.cpu_stats.avg_active_cores),
			color: "rgb(210, 150, 95)",
		},
		{
			name: "Requested CPU",
			value: parseFloat(jobData.metaData.cpu_stats.allocated_cores),
			color: "rgb(241, 203, 110)",
		},
	];

	// handle time format
	function formatTimestamp(timestamp) {
		const date = new Date(timestamp);

		return date.toLocaleString("en-AU", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		});
	}
	const jobStartTime = formatTimestamp(jobData.metaData.start_time);

	return (
		<div className="flex flex-col gap-3">
			{/* breadcrumb above */}
			<RBreadCrumb
				items={[
					{ name: "Home", path: "/" },
					{ name: "Job Explorer", path: "/job-explorer" },
					{ name: `${jobName}` },
				]}
			/>

			{/* header - job metadata */}
			<div className="header-container">
				<div className="header-text-container">
					<div className="header-text">{jobName}</div>
					{/* <span className="status-badge" data-status={jobSampleData.status.toLowerCase()}>
						{jobSampleData.status}
					</span> */}
				</div>
				<div className="header-info">
					<p className="p-info">
						<b>Job Id</b>: #{jobData.metaData.job_id} / <b>Job Script</b>:{" "}
						{jobData.metaData.job_script}
					</p>
					<p className="p-info">
						<b>Project</b>: {jobData.metaData.project} / <b>Group</b>:{" "}
						{jobData.metaData.group} / <b>User</b>: {jobData.metaData.job_owner}
					</p>
					<p className="p-info">
						<b>Start Time</b>: {jobStartTime}
					</p>
				</div>
			</div>

			<div className="main-content flex flex-col gap-8">
				{/* Metrics Cards */}
				<MetricsCards jobData={jobData.metaData} />

				{/* Charts Section */}
				<div className="flex justify-between gap-6">
					{/* <LineChart jobData={jobData} /> */}
					{/* <CPUPieChart data={jobData.memoryData} /> */}
					<ReusablePieChart data={CPUPieData} title={`CPU Requested / Allocated`} />
					{/* <MemoryPieChart data={jobData.memoryData} /> */}
					<ReusablePieChart data={memoryPieData} title={`Memory Requested / Allocated`} />
				</div>

				{/* I/O Performance and Resource Waste */}
				{/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> */}
				<div className="grid grid-cols-1  gap-6">
					{/* I/O Performance */}
					{/* <IOCard jobSampleData={jobSampleData} /> */}

					{/* Resource Waste Analysis */}
					<ResourceWasteAnalysisCard data={jobData.wasteData} />
				</div>

				{/* Optimization Suggestions */}
				<SuggestionCard data={jobData.suggestionData} />
			</div>
		</div>
	);
};

export default JobDetailsPage;
