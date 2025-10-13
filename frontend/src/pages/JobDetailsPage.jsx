import React, { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { Download, AlertTriangle, X, ChevronRight } from "lucide-react";
import "../styles/JobDetailsPage.css";

import MetricsCards from "../components/MetricsCards";
import LineChart from "../components/LineChart";
import ResourceWasteAnalysisCard from "../components/ResourceWasteAnalysisCard";
import SuggestionCard from "../components/SuggestionCard";
import MemoryPieChart from "../components/MemoryPieChart";
import ReusablePieChart from "../components/PieChart";
import IOCard from "../components/IOCard";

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

	// handle memorydata for pie chart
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

	return (
		<>
			{/* nav bar above */}
			<div className="flex flex-col gap-3">
				<nav className="flex items-center gap-2 text-sm text-gray-300 ml-1">
					<Link to="/" className="nav-header-text">
						Home
					</Link>
					<ChevronRight className="w-4 h-4" />
					<Link to="/job-explorer" className="nav-header-text">
						Job Explorer
					</Link>
					<ChevronRight className="w-4 h-4" />
					<span className="text-gray-400">{jobName}</span>
				</nav>
				<hr className="text-gray-300" />
			</div>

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
						Job Id: #{jobData.metaData.job_id} / Job Script:{" "}
						{jobData.metaData.job_script}
					</p>
					<p className="p-info">
						Project: {jobData.metaData.project} / Group: {jobData.metaData.group} /
						User: {jobData.metaData.job_owner}
					</p>
					<p className="p-info">Start Time: {jobData.metaData.start_time}</p>
				</div>
			</div>

			<div className="stats-content flex flex-col gap-6">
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
		</>
	);
};

export default JobDetailsPage;
