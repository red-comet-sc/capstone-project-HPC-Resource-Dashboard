import React from "react";
import { useParams, Link } from "react-router-dom";
import { Download, AlertTriangle, X, ChevronRight } from "lucide-react";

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
			<nav className="flex items-center gap-2 text-sm text-gray-600 mb-6">
				<Link to="/" className="hover:text-indigo-600">
					Home
				</Link>
				<ChevronRight className="w-4 h-4" />
				<Link to="/job-explorer" className="hover:text-indigo-600">
					File Upload
				</Link>
				<ChevronRight className="w-4 h-4" />
				<span className="text-gray-900">{jobData.jobName}</span>
			</nav>

			{/* header */}
			<div className="header-container">
				<div className="header-text-container">
					<div className="header-text">{jobData.jobName}</div>
					<span
						className={`status-icon ${
							jobData.status === "Completed"
								? "bg-teal-100 text-teal-700"
								: jobData.status === "Failed"
								? "bg-red-100 text-red-700"
								: "bg-yellow-100 text-yellow-700"
						}`}
					>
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
			<div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
				{/* CPU */}
				<div className="bg-white rounded-lg border border-gray-200 p-4">
					<p className="text-xs text-gray-500 mb-1">CPU</p>
					<p className="text-sm text-gray-600">Usage/Requested</p>
					<p className="text-2xl font-bold text-red-600 mt-2">
						~{jobData.metrics.cpu.usage}
						<span className="text-base text-gray-400">
							/{jobData.metrics.cpu.requested}
						</span>
					</p>
				</div>

				{/* Memory */}
				<div className="bg-white rounded-lg border border-gray-200 p-4">
					<p className="text-xs text-gray-500 mb-1">Memory</p>
					<p className="text-sm text-gray-600">Usage/Requested</p>
					<p className="text-2xl font-bold text-red-600 mt-2">
						{jobData.metrics.memory.usage}
						<span className="text-base text-gray-400">
							/{jobData.metrics.memory.requested}
						</span>
					</p>
				</div>

				{/* WallTime */}
				<div className="bg-white rounded-lg border border-gray-200 p-4">
					<p className="text-xs text-gray-500 mb-1">WallTime</p>
					<p className="text-sm text-gray-600">Usage/Requested</p>
					<p className="text-2xl font-bold text-gray-900 mt-2">
						{jobData.metrics.walltime.usage}
						<span className="text-base text-gray-400">
							/{jobData.metrics.walltime.requested}
						</span>
					</p>
				</div>

				{/* Queue */}
				<div className="bg-white rounded-lg border border-gray-200 p-4">
					<p className="text-xs text-gray-500 mb-1">Queue</p>
					<p className="text-2xl font-bold text-gray-900 mt-6">{jobData.metrics.queue}</p>
				</div>

				{/* Cost */}
				<div className="bg-white rounded-lg border border-gray-200 p-4">
					<p className="text-xs text-gray-500 mb-1">Cost</p>
					<p className="text-2xl font-bold text-gray-900 mt-6">{jobData.metrics.cost}</p>
				</div>
			</div>
		</>
	);
};

export default JobDetailsPage;
