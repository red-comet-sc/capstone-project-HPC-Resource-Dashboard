import React from "react";

const MetricsCards = ({ jobData }) => {
	return (
		<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
			{/* CPU */}
			<div className="card">
				<p className="text-xs text-gray-500 mb-1">CPU Cores</p>
				<p className="text-sm text-gray-600">Usage / Requested</p>
				<p className="text-2xl font-bold text-red-600 mt-2">
					~{jobData.cpu_stats.avg_active_cores}
					<span className="text-base text-gray-400">
						/{jobData.cpu_stats.allocated_cores}
					</span>
				</p>
			</div>

			{/* Memory */}
			<div className="card">
				<p className="metric-header">Memory</p>
				<p className="metric-header-2">Usage/Requested</p>
				<p className="text-2xl font-bold text-red-600 mt-2">
					{jobData.mem_stats.used_bytes}
					<span className="text-base text-gray-400">
						/{jobData.mem_stats.allocated_bytes}
					</span>
				</p>
			</div>

			{/* WallTime */}
			<div className="card">
				<p className="metric-header">WallTime</p>
				<p className="metric-header-2">Usage/Requested</p>
				<p className="text-2xl font-bold text-red-600 mt-2">
					{jobData.runtime_stats.used_seconds}
					<span className="text-base text-gray-400">
						/{jobData.runtime_stats.allocated_seconds}
					</span>
				</p>
			</div>

			{/* FS */}
			<div className="card">
				<p className="metric-header">Storage</p>
				<p className="metric-header-2">Usage/Requested</p>
				<p className="text-2xl font-bold text-red-600 mt-2">
					{jobData.fs_stats.used_bytes}
					<span className="text-base text-gray-400">
						/{jobData.fs_stats.allocated_bytes}
					</span>
				</p>
			</div>
		</div>
	);
};

export default MetricsCards;
