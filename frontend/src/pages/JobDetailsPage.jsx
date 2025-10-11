import React from "react";
import { useParams, Link } from "react-router-dom";
import { Download, AlertTriangle, X, ChevronRight } from "lucide-react";
import "../styles/JobDetailsPage.css";

import MetricsCards from "../components/MetricsCards";
import LineChart from "../components/LineChart";

const JobDetailsPage = () => {
	const jobData = {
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
					<span className="text-gray-400">{jobData.jobName}</span>
				</nav>
				<hr className="text-gray-300" />
			</div>

			{/* header - job metadata */}
			<div className="header-container">
				<div className="header-text-container">
					<div className="header-text">{jobData.jobName}</div>
					<span className="status-badge" data-status={jobData.status.toLowerCase()}>
						{jobData.status}
					</span>
				</div>
				<div className="header-info">
					<p className="p-info">
						Job Id: #{jobData.jobId} / Job Script: {jobData.jobScript}
					</p>
					<p className="p-info">
						Project: {jobData.project} / Group: {jobData.group} / User: {jobData.user}
					</p>
					<p className="p-info">Completion Time: {jobData.completionTime}</p>
				</div>
			</div>

			{/* Metrics Cards */}
			<MetricsCards jobData={jobData} />

			{/* Charts Section */}
			{/* <LineChart jobData={jobData} /> */}

			{/* I/O Performance and Resource Waste */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
				{/* I/O Performance */}
				<div className="card">
					<div className="flex justify-between items-center mb-4">
						<h3 className="text-lg font-semibold text-gray-900">I/O Performance</h3>
						<span className="text-sm text-gray-600">
							{jobData.ioPerformance.rating}
						</span>
					</div>
					<div className="space-y-3">
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">Total I/O</span>
							<span className="font-medium text-gray-900">
								{jobData.ioPerformance.totalIO}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">• Read</span>
							<span className="font-medium text-gray-900">
								{jobData.ioPerformance.read}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">• Write</span>
							<span className="font-medium text-gray-900">
								{jobData.ioPerformance.write}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">Throughput</span>
							<span className="font-medium text-gray-900">
								{jobData.ioPerformance.throughput}
							</span>
						</div>
						<div className="flex justify-between text-sm">
							<span className="text-blue-600">Workload</span>
							<span className="font-medium text-gray-900">
								{jobData.ioPerformance.workload}
							</span>
						</div>
					</div>
				</div>

				{/* Resource Waste Analysis */}
				<div className="card">
					<div className="flex justify-between items-center mb-4">
						<h3 className="text-lg font-semibold text-gray-900">
							Resource Waste Analysis
						</h3>
						<span className="text-sm text-red-600 font-medium">High Waste!</span>
					</div>
					<div className="space-y-3">
						{jobData.resourceWaste.map((item, index) => (
							<div key={index} className="flex justify-between text-sm">
								<span className="text-blue-600">{item.name}</span>
								<span className="font-medium text-gray-900">{item.percentage}</span>
							</div>
						))}
					</div>
				</div>
			</div>

			{/* Optimization Suggestions */}
			<div className="card">
				<h3 className="text-lg font-semibold text-gray-900 mb-4">
					Optimization Suggestions
				</h3>
				<div className="space-y-3">
					{jobData.optimizationSuggestions.map((suggestion) => (
						<div
							key={suggestion.id}
							className={`flex items-start gap-3 p-4 rounded-lg border-l-4 ${
								suggestion.type === "error"
									? "bg-red-50 border-red-500"
									: suggestion.type === "success"
									? "bg-green-50 border-green-500"
									: suggestion.type === "warning"
									? "bg-yellow-50 border-yellow-500"
									: "bg-blue-50 border-blue-500"
							}`}
						>
							<div className="flex-1">
								<h4 className="font-medium text-gray-900 mb-1">
									{suggestion.title}
								</h4>
								<p className="text-sm text-gray-600">{suggestion.description}</p>
							</div>
							<button className="text-gray-400 hover:text-gray-600">
								<X className="w-5 h-5" />
							</button>
						</div>
					))}
				</div>
			</div>
		</>
	);
};

export default JobDetailsPage;
