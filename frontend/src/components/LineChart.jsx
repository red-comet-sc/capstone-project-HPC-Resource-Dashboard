import React from "react";

const LineChart = ({ data, title, status, statusText, efficiency, description }) => {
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

export default LineChart;
