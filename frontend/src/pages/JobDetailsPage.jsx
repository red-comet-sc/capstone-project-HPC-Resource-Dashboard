import React, { use, useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { Download, AlertTriangle, X, ChevronRight, Home } from "lucide-react";
import "../styles/JobDetailsPage.css";

import MetricsCards from "../components/MetricsCards";
import ResourceWasteAnalysisCard from "../components/ResourceWasteAnalysisCard";
import SuggestionCard from "../components/SuggestionCard";
import RPieChart from "../components/RPieChart";
import IOCard from "../components/IOCard";
import RBreadCrumb from "../components/RBreadCrumb";
import RMetricCard from "../components/RMetricCard";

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
	// TODO: curr: extract id from url to GET all data
	// Get jobId from URL parameter
	const { id } = useParams();
	const jobId = id;

	// Get projectName and jobResult from navigation state
	const location = useLocation();
	const { jobResult } = location.state || {};
	// const jobName = jobResult?.project_name;

	console.log("Job ID from URL:", jobId);
	console.log("Job Result from state:", jobResult);

	const [jobData, setJobData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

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
				// console.log("suggestion data:", suggestionData);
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

	const jobName = jobResult?.project_name || jobData.metaData.project_name;
	console.log("project name:", jobName);

	// handle metrics data
	const CPUData = {
		used: jobData.metaData.cpu_stats.avg_active_cores,
		requested: jobData.metaData.cpu_stats.allocated_cores,
	};
	const memoryData = {
		used: jobData.metaData.mem_stats.used_bytes,
		requested: jobData.metaData.mem_stats.allocated_bytes,
	};
	const timeData = {
		used: jobData.metaData.runtime_stats.used_seconds,
		requested: jobData.metaData.runtime_stats.allocated_seconds,
	};
	const fsData = {
		used: jobData.metaData.fs_stats.used_bytes,
		requested: jobData.metaData.fs_stats.allocated_bytes,
	};

	// handle data
	const CPUPieData = [
		{
			name: "Average Used CPU Cores",
			value: parseFloat(CPUData.used),
			displayValue: CPUData.used,
			color: "rgb(210, 150, 95)",
		},
		{
			name: "Requested CPU",
			value: parseFloat(CPUData.requested),
			displayValue: CPUData.requested,
			color: "rgb(241, 203, 110)",
		},
	];
	const memoryPieData = [
		{
			name: "Actual Used Memory",
			value: parseFloat(memoryData.used),
			displayValue: memoryData.used,
			color: "rgb(134, 114, 243)",
		},
		{
			name: "Requested Memory",
			value: parseFloat(memoryData.requested),
			displayValue: memoryData.requested,
			color: "rgb(177, 169, 240)",
		},
	];
	const timePieData = [
		{
			name: "Actual Walltime",
			value: parseFloat(timeData.used),
			displayValue: timeData.used,
			color: "#3B82F6",
		},
		{
			name: "Requested Walltime",
			value: parseFloat(timeData.requested),
			displayValue: timeData.requested,
			color: "#93C5FD",
		},
	];
	const storagePieData = [
		{
			name: "Actual File System Usage",
			value: parseFloat(fsData.used),
			displayValue: fsData.used,
			color: "#10B981",
		},
		{
			name: "Requested Storage",
			value: parseFloat(fsData.requested),
			displayValue: fsData.requested,
			color: "#6EE7B7",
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
	console.log("jobData.suggestionData", jobData.suggestionData);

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
				{/* <MetricsCards jobData={jobData.metaData} /> */}
				<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
					<RMetricCard
						metric={`CPU Cores`}
						used={CPUData.used}
						requested={CPUData.requested}
						threshold={`60`}
					/>
					<RMetricCard
						metric={`Memory`}
						used={memoryData.used}
						requested={memoryData.requested}
						threshold={`60`}
						isSize
					/>
					<RMetricCard
						metric={`WallTime`}
						used={timeData.used}
						requested={timeData.requested}
						threshold={`60`}
						isTime
					/>
					<RMetricCard
						metric={`Storage`}
						used={fsData.used}
						requested={fsData.requested}
						threshold={`60`}
						isSize
					/>
				</div>
				{/* Charts Section */}
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<RPieChart data={CPUPieData} title={`CPU Allocated / Requested`} />
					<RPieChart data={memoryPieData} title={`Memory Allocated / Requested`} isSize />
					<RPieChart data={timePieData} title={`Walltime Allocated / Requested`} isTime />
					<RPieChart
						data={storagePieData}
						title={`Storage Allocated / Requested`}
						isSize
					/>
				</div>
				{/* I/O Performance and Resource Waste */}
				{/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> */}
				{/* <div className="grid grid-cols-1  gap-6"> */}
				{/* I/O Performance */}
				{/* <IOCard jobSampleData={jobSampleData} /> */}

				{/* Resource Waste Analysis */}
				{/* <ResourceWasteAnalysisCard data={jobData.wasteData} /> */}
				{/* </div> */}
				{/* Optimization Suggestions */}
				<SuggestionCard suggestionData={jobData.suggestionData} />
			</div>
		</div>
	);
};

export default JobDetailsPage;
