import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Download, AlertTriangle, X, ChevronRight } from "lucide-react";
import "../styles/JobDetailsPage.css";

import MetricsCards from "../components/MetricsCards";
import LineChart from "../components/LineChart";
import ResourceWasteAnalysisCard from "../components/ResourceWasteAnalysisCard";
import SuggestionCard from "../components/SuggestionCard";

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

		metrics: {
			cpu: {
				usage: "6",
				requested: "104",
			},
			memory: {
				usage: "17.8GB Peak",
				requested: "398GB",
			},
			walltime: {
				usage: "8m45s",
				requested: "4h",
			},
			queue: "Normal",
			cost: "30.33 SUs",
		},

		charts: {
			cpu: {
				status: "warning",
				statusText: "Severely Under-utilized",
				efficiency: "5.8%",
				description: "98 cores (94.2%) were idle throughout execution",
				data: [
					{ usage: 6, requested: 104 },
					{ usage: 8, requested: 104 },
					// ... more data points
				],
			},
			memory: {
				status: "warning",
				statusText: "Major Over-Allocation",
				efficiency: "3.8%",
				description: "Requested 25x more memory than actually needed",
				data: [
					{ usage: 15, requested: 398 },
					{ usage: 17, requested: 398 },
					// ... more data points
				],
			},
		},

		ioPerformance: {
			rating: "Fair",
			totalIO: "61.8 GB",
			read: "26.1 GB (41%)",
			write: "34.9 GB (57%)",
			throughput: "120 MB/s",
			workload: "I/O Intensive",
		},

		resourceWaste: [
			{ name: "CPU Waste", percentage: "96%" },
			{ name: "Memory Waste", percentage: "85%" },
			{ name: "WallTime Waste", percentage: "96%" },
			{ name: "Service Units Waste", percentage: "90%" },
		],

		optimizationSuggestions: [
			{
				id: 1,
				type: "error",
				title: "Alert title",
				description:
					"Provide users with non-disruptive feedback or the status of an action",
			},
			{
				id: 2,
				type: "success",
				title: "Alert title",
				description:
					"Provide users with non-disruptive feedback or the status of an action",
			},
			{
				id: 3,
				type: "warning",
				title: "Alert title",
				description:
					"Provide users with non-disruptive feedback or the status of an action",
			},
			{
				id: 4,
				type: "info",
				title: "Alert title",
				description:
					"Provide users with non-disruptive feedback or the status of an action",
			},
		],
	};

	const jobId = "150844809.gadi-pbs";
	const [jobData, setJobData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	// fetch data
	useEffect(() => {
		const fetchAllData = async () => {
			try {
				const [wasteRes, memoryRes, suggestionRes] = await Promise.all([
					fetch(`http://localhost:8000/jobs/${jobId}/resource-waste-analysis`),
					fetch(`http://localhost:8000/jobs/${jobId}/memory-usage`),
					fetch(`http://localhost:8000/jobs/${jobId}/optimization-suggestions`),
				]);
				const [wasteData, memoryData, suggestionData] = await Promise.all([
					wasteRes.json(),
					memoryRes.json(),
					suggestionRes.json(),
				]);

				setJobData({ wasteData, memoryData, suggestionData });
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
						File Upload
					</Link>
					<ChevronRight className="w-4 h-4" />
					<span className="text-gray-400">{jobSampleData.jobName}</span>
				</nav>
				<hr className="text-gray-300" />
			</div>

			{/* header - job metadata */}
			<div className="header-container">
				<div className="header-text-container">
					<div className="header-text">{jobSampleData.jobName}</div>
					<span className="status-badge" data-status={jobSampleData.status.toLowerCase()}>
						{jobSampleData.status}
					</span>
				</div>
				<div className="header-info">
					<p className="p-info">
						Job Id: #{jobSampleData.jobId} / Job Script: {jobSampleData.jobScript}
					</p>
					<p className="p-info">
						Project: {jobSampleData.project} / Group: {jobSampleData.group} / User:{" "}
						{jobSampleData.user}
					</p>
					<p className="p-info">Completion Time: {jobSampleData.completionTime}</p>
				</div>
			</div>

			{/* Metrics Cards */}
			<MetricsCards jobData={jobSampleData} />

			{/* Charts Section */}
			{/* <LineChart jobData={jobData} /> */}

			{/* I/O Performance and Resource Waste */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
				{/* I/O Performance */}
				<div className="card">
					<div className="flex justify-between items-center mb-4">
						<h3 className="text-lg font-semibold text-gray-900">I/O Performance</h3>
						<span className="text-sm text-gray-600">
							{jobSampleData.ioPerformance.rating}
						</span>
					</div>
					<div className="space-y-3">
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">Total I/O</span>
							<span className="font-medium text-gray-900">
								{jobSampleData.ioPerformance.totalIO}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">• Read</span>
							<span className="font-medium text-gray-900">
								{jobSampleData.ioPerformance.read}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">• Write</span>
							<span className="font-medium text-gray-900">
								{jobSampleData.ioPerformance.write}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">Throughput</span>
							<span className="font-medium text-gray-900">
								{jobSampleData.ioPerformance.throughput}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">Workload</span>
							<span className="font-medium text-gray-900">
								{jobSampleData.ioPerformance.workload}
							</span>
						</div>
					</div>
				</div>

				{/* Resource Waste Analysis */}
				<ResourceWasteAnalysisCard data={jobData.wasteData} />
			</div>

			{/* Optimization Suggestions */}
			<SuggestionCard data={jobData.suggestionData} />
		</>
	);
};

export default JobDetailsPage;
