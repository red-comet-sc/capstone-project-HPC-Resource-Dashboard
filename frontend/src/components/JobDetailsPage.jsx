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

	// Chart component
	const UsageChart = ({ data, title, status, statusText, efficiency, description }) => {
		const maxValue = Math.max(...data.map((d) => d.requested));

		return (
			<div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
				<div className="flex justify-between items-start mb-4">
					<h3 className="text-lg font-semibold text-gray-900">{title}</h3>
					<span className="text-red-600 font-medium">{statusText}</span>
				</div>

				<div className="relative h-48 mb-4">
					<div className="flex items-end justify-between h-full gap-2">
						{data.map((item, index) => (
							<div
								key={index}
								className="flex-1 flex flex-col justify-end items-center h-full"
							>
								{/* Requested (gray bar) */}
								<div
									className="w-full bg-gray-200 rounded-t relative"
									style={{ height: `${(item.requested / maxValue) * 100}%` }}
								>
									{/* Usage (blue line overlay) */}
									<div
										className="absolute bottom-0 left-0 right-0 border-t-2 border-blue-500"
										style={{
											bottom: `${(item.usage / item.requested) * 100}%`,
										}}
									/>
								</div>
							</div>
						))}
					</div>
				</div>

				<div className="space-y-2">
					<div className="flex justify-between text-sm">
						<span className="text-gray-600">{title} Efficiency</span>
						<span className="font-semibold text-gray-900">{efficiency}</span>
					</div>
					<p className="text-sm text-gray-600">{description}</p>
					<button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
						View Details
					</button>
				</div>
			</div>
		);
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

			{/* Charts Section */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
				<UsageChart
					data={jobData.charts.cpu.data}
					title="CPU Usage OverTime"
					status={jobData.charts.cpu.status}
					statusText={jobData.charts.cpu.statusText}
					efficiency={jobData.charts.cpu.efficiency}
					description={jobData.charts.cpu.description}
				/>
				<UsageChart
					data={jobData.charts.memory.data}
					title="Memory Usage OverTime"
					status={jobData.charts.memory.status}
					statusText={jobData.charts.memory.statusText}
					efficiency={jobData.charts.memory.efficiency}
					description={jobData.charts.memory.description}
				/>
			</div>

			{/* I/O Performance and Resource Waste */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
				{/* I/O Performance */}
				<div className="bg-white rounded-lg border border-gray-200 p-6">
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
				<div className="bg-white rounded-lg border border-gray-200 p-6">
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
			<div className="bg-white rounded-lg border border-gray-200 p-6">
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
