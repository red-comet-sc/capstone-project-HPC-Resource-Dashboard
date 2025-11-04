import React, { useState } from "react";
import ResourceAllocationChart from "./ResourceAllocationChart";
import { Cpu, HardDrive, Clock, Database } from "lucide-react";

const METRICS_CONFIG = [
	{
		id: "cpu",
		icon: <Cpu size={20} />,
		label: "CPU",
		title: "CPU Cores Requested vs Allocated",
		textY: "CPU Cores",
	},
	{
		id: "memory",
		icon: <HardDrive size={20} />,
		label: "Memory",
		title: "Memory Requested vs Allocated",
		textY: "Memory Bytes",
	},
	{
		id: "walltime",
		icon: <Clock size={20} />,
		label: "Walltime",
		title: "Walltime Requested vs Allocated",
		textY: "Time",
	},
	{
		id: "storage",
		icon: <Database size={20} />,
		label: "Storage",
		title: "Storage Requested vs Allocated",
		textY: "Storage Bytes",
	},
];

const TabbedCard = ({ metrics = METRICS_CONFIG, data }) => {
	const [activeTab, setActiveTab] = useState(metrics[0]?.id || "CPU");
	const activeMetric = metrics.find((metric) => metric.id === activeTab);

	return (
		<div className="w-full shadow-lg shadow-indigo-100/50">
			{/* Tab Container */}
			<div className="pt-2 px-2 rounded-t-lg">
				<div className="flex gap-2">
					{metrics.map((metric, index) => {
						const isActive = activeTab === metric.id;

						return (
							<div
								key={index}
								onClick={() => setActiveTab(metric.id)}
								className={`
                                    relative
                                    px-6 py-3
                                    cursor-pointer
                                    text-base font-medium
                                    transition-all duration-500
                                    flex items-center justify-center gap-2
                                    min-w-[140px]
                                    ${
										isActive
											? "bg-white text-slate-800  z-10 font-semibold rounded-t-xl"
											: "bg-gray-100 text-slate-600 hover:bg-indigo-300/30 rounded-t-lg"
									}
                                `}
								style={{
									paddingTop: "8px",
									paddingBottom: "8px",
								}}
							>
								{/* Tab Content */}
								<span>{metric.icon}</span>
								<span>{metric.label}</span>

								{/* Active tab indicator line */}
								{isActive && (
									<div className="absolute top-0 left-0 right-0 h-[3px] bg-indigo-500 rounded-t-sm" />
								)}
							</div>
						);
					})}
				</div>
			</div>

			{/* Tab Content */}
			<div className="bg-white rounded-b-lg" style={{ paddingTop: "20px" }}>
				{activeMetric && (
					<ResourceAllocationChart
						jobData={data[activeMetric.id]}
						title={activeMetric.title}
						textY={activeMetric.textY}
						chartMatric={activeMetric.id}
					/>
				)}
			</div>
		</div>
	);
};

export default TabbedCard;
