import React from "react";

const MetricsCards = ({ jobData }) => {
	return (
		<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
			{/* CPU */}
			<div className="card">
				<p className="metric-header">CPU</p>
				<p className="metric-header-2">Usage/Requested</p>
				<p className="text-2xl font-bold text-red-600 mt-2">
					~{jobData.metrics.cpu.usage}
					<span className="text-base text-gray-400">
						/{jobData.metrics.cpu.requested}
					</span>
				</p>
			</div>

			{/* Memory */}
			<div className="card">
				<p className="metric-header">Memory</p>
				<p className="metric-header-2">Usage/Requested</p>
				<p className="text-2xl font-bold text-red-600 mt-2">
					{jobData.metrics.memory.usage}
					<span className="text-base text-gray-400">
						/{jobData.metrics.memory.requested}
					</span>
				</p>
			</div>

			{/* WallTime */}
			<div className="card">
				<p className="metric-header">WallTime</p>
				<p className="metric-header-2">Usage/Requested</p>
				<p className="text-2xl font-bold text-gray-900 mt-2">
					{jobData.metrics.walltime.usage}
					<span className="text-base text-gray-400">
						/{jobData.metrics.walltime.requested}
					</span>
				</p>
			</div>

			{/* Cost */}
			<div className="card">
				<p className="metric-header">Cost</p>
				<p className="text-2xl font-bold text-gray-900 mt-6">{jobData.metrics.cost}</p>
			</div>
		</div>
	);
};

export default MetricsCards;
