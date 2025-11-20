import React, { useState } from "react";
import ResourceAllocationChart from "./ResourceAllocationChart";
import { Cpu, HardDrive, Clock, Database, MemoryStick } from "lucide-react";

const METRICS_CONFIG = [
	{
		id: "cpu",
		icon: <Cpu size={20} />,
		label: "CPU",
		title: "CPU Cores Requested vs Actually Used",
		textY: "CPU Cores",
	},
	{
		id: "gpu",
		icon: <MemoryStick size={20} />,
		label: "GPU",
		title: "GPU Cores Requested vs Actually Used",
		textY: "GPU Cores",
	},
	{
		id: "memory",
		icon: <HardDrive size={20} />,
		label: "Memory",
		title: "Memory Requested vs Actually Used",
		textY: "Memory Bytes",
	},
	{
		id: "walltime",
		icon: <Clock size={20} />,
		label: "Walltime",
		title: "Walltime Requested vs Actually Used",
		textY: "Time",
	},
	{
		id: "storage",
		icon: <Database size={20} />,
		label: "Storage",
		title: "Storage Requested vs Actually Used",
		textY: "Storage Bytes",
	},
];

const TabbedCard = ({ metrics = METRICS_CONFIG, data }) => {
	const [activeTab, setActiveTab] = useState(metrics[0]?.id || "cpu");
	const activeMetric = metrics.find((metric) => metric.id === activeTab);

	// --- FIXED: Safely get data for active metric, ensuring it's always an array ---
	const activeData = data?.[activeMetric?.id];

	// Ensure we always pass a valid array (empty array if no data)
	const chartData = Array.isArray(activeData) ? activeData : [];

	return (
		<div className="w-full ">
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
											? "bg-[var(--card-bg)] text-[var(--card-fg)]  z-10 font-semibold rounded-t-xl"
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
			<div
				className="bg-[var(--card-bg)] rounded-b-lg shadow-[var(--card-shadow)] hover:shadow-[var(--card-shadow-hover)]"
				style={{ paddingTop: "20px" }}
			>
				{activeMetric && (
					<ResourceAllocationChart
						jobData={chartData}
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
