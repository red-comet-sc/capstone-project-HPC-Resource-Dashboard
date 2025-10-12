import React from "react";

const IOCard = ({ jobSampleData }) => {
	return (
		<div className="card">
			<div className="flex justify-between items-center mb-4">
				<h3 className="text-lg font-semibold text-gray-900">I/O Performance</h3>
				<span className="text-sm text-gray-600">{jobSampleData.ioPerformance.rating}</span>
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
	);
};

export default IOCard;
