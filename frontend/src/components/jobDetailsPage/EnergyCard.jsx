import React, { useState } from "react";
import { Zap, ChevronDown, ChevronUp, Info, Leaf, TriangleAlert } from "lucide-react";
import { calculateEnergyMetrics } from "../../utils/jobDataTransformers";

const EnergyCard = ({ metaData }) => {
	const [isInfoExpanded, setIsInfoExpanded] = useState(false);
	const energyMetrics = calculateEnergyMetrics(metaData);

	// Helper to get color based on energy efficiency
	const getEnergyColor = (kwh) => {
		if (kwh < 1) return "text-green-600";
		if (kwh < 10) return "text-yellow-600";
		return "text-orange-600";
	};

	return (
		<div className="card other-metric-card text-sm 2xl:text-lg gap-1 relative">
			{/* Main Stats */}
			<div className="flex gap-4 items-center">
				<Zap size={24} />
				<div className="flex flex-col gap-1 text-left">
					<div>
						Energy Consumed:{" "}
						<span
							className={`font-semibold ${getEnergyColor(
								energyMetrics.total_energy_kwh
							)}`}
						>
							{energyMetrics.total_energy_kwh} kWh
						</span>
					</div>
					<div>
						Energy Cost:{" "}
						<span className="font-semibold text-green-600">
							${energyMetrics.total_cost_aud.toFixed(2)} AUD
						</span>
					</div>
					<div className="flex items-center gap-1 text-xs 2xl:text-base text-gray-500">
						<Leaf size={12} className="text-green-500" />
						<span>CO₂: {energyMetrics.environmental.co2_kg} kg</span>
					</div>
				</div>
			</div>

			<hr className="text-gray-200" />

			{/* Collapsible Info Section */}
			<div className="flex flex-col relative">
				<button
					onClick={() => setIsInfoExpanded(!isInfoExpanded)}
					className="flex items-center justify-between text-left text-gray-500 hover:text-indigo-900 transition-colors text-xs py-1 px-1 rounded hover:bg-gray-50"
					aria-expanded={isInfoExpanded}
					aria-controls="energy-info-section"
				>
					<span className="flex gap-2 items-center">
						<Info size={16} />
						Energy breakdown
					</span>
					{isInfoExpanded ? (
						<ChevronUp size={16} className="flex-shrink-0" />
					) : (
						<ChevronDown size={16} className="flex-shrink-0" />
					)}
				</button>

				{/* Expandable Content - Absolutely Positioned */}
				{isInfoExpanded && (
					<div
						id="energy-info-section"
						className="absolute top-full left-0 right-0 mt-1 bg-[var(--app-bg)] border border-gray-200 rounded-lg shadow-lg z-50 transition-all duration-200 animate-in fade-in slide-in-from-top-2"
						style={{ padding: "20px", marginTop: "10px" }}
					>
						<div className="flex flex-col gap-3 text-left text-xs 2xl:text-base">
							{/* Energy Breakdown */}
							<div className="flex flex-col gap-1">
								<div className="font-semibold text-gray-700 flex items-center gap-1">
									<Zap size={14} className="text-yellow-500" />
									Energy Breakdown
								</div>
								<div className="space-y-1 text-gray-600 flex flex-col gap-1">
									<div className="flex flex-col gap-0.5">
										{energyMetrics.breakdown.cpu_kwh > 0 && (
											<div className="flex justify-between">
												<span>
													CPU (
													{energyMetrics.resources.cpu_cores_used.toFixed(
														1
													)}{" "}
													cores × {energyMetrics.hours.runtime_hours}h):
												</span>
												<span className="font-mono">
													{energyMetrics.breakdown.cpu_kwh} kWh
												</span>
											</div>
										)}
										{energyMetrics.breakdown.gpu_kwh > 0 && (
											<div className="flex justify-between">
												<span>
													GPU ({energyMetrics.hours.gpu_hours.toFixed(1)}
													h):
												</span>
												<span className="font-mono">
													{energyMetrics.breakdown.gpu_kwh} kWh
												</span>
											</div>
										)}
										{energyMetrics.breakdown.memory_kwh > 0 && (
											<div className="flex justify-between">
												<span>
													Memory ({energyMetrics.resources.memory_gb_used}{" "}
													GB):
												</span>
												<span className="font-mono">
													{energyMetrics.breakdown.memory_kwh} kWh
												</span>
											</div>
										)}
									</div>
									<div
										className="flex justify-between border-t"
										style={{ paddingTop: "2px" }}
									>
										<span>Compute subtotal:</span>
										<span className="font-mono font-medium">
											{energyMetrics.breakdown.compute_kwh} kWh
										</span>
									</div>
									<div className="flex justify-between text-gray-500">
										<span>
											Infrastructure (PUE {energyMetrics.config.pue}):
										</span>
										<span className="font-mono">
											+{energyMetrics.breakdown.infrastructure_kwh} kWh
										</span>
									</div>
									<div
										className="flex justify-between border-t font-semibold text-gray-700"
										style={{ paddingTop: "3px" }}
									>
										<span>Total:</span>
										<span className="font-mono">
											{energyMetrics.total_energy_kwh} kWh
										</span>
									</div>
								</div>
							</div>

							{/* Efficiency Context */}
							{/* {(energyMetrics.efficiency.cpu_utilization > 0 ||
								energyMetrics.efficiency.runtime_utilization > 0) && (
								<div className="bg-yellow-50 border-l-2 border-yellow-400 rounded px-2 py-1.5">
									<div className="font-medium text-yellow-900 text-[11px] mb-0.5">
										⚡ Efficiency Impact:
									</div>
									<div className="text-yellow-700 text-[10px] space-y-0.5">
										{energyMetrics.efficiency.cpu_utilization > 0 && (
											<div>
												• CPU utilization:{" "}
												{energyMetrics.efficiency.cpu_utilization.toFixed(
													1
												)}
												%
											</div>
										)}
										{energyMetrics.efficiency.runtime_utilization > 0 && (
											<div>
												• Runtime efficiency:{" "}
												{energyMetrics.efficiency.runtime_utilization.toFixed(
													1
												)}
												%
											</div>
										)}
									</div>
								</div>
							)} */}

							{/* Environmental Impact */}
							{/* <div>
								<div className="font-semibold text-gray-700 mb-2 flex items-center gap-1">
									<Leaf size={14} className="text-green-500" />
									Environmental Impact
								</div>
								<div className="space-y-1 text-gray-600">
									<div className="flex justify-between">
										<span>CO₂ emissions:</span>
										<span className="font-mono">
											{energyMetrics.environmental.co2_kg} kg
										</span>
									</div>
									<div className="flex justify-between text-xs text-gray-500">
										<span>Trees to offset:</span>
										<span>
											~{energyMetrics.equivalents.trees_to_offset} trees/year
										</span>
									</div>
								</div>
							</div> */}

							{/* Real-world Equivalents */}
							{/* <div className="bg-blue-50 border-l-2 border-blue-400 rounded px-2 py-2">
								<div className="font-medium text-blue-900 mb-1 text-[11px]">
									🏠 Real-world equivalent:
								</div>
								<div className="text-blue-700 text-[11px] space-y-0.5">
									{energyMetrics.equivalents.household_days >= 0.1 && (
										<div>
											• Powers an average home for{" "}
											<span className="font-semibold">
												{energyMetrics.equivalents.household_days} days
											</span>
										</div>
									)}
									<div>
										• {energyMetrics.equivalents.led_bulb_hours} hours of LED
										lighting
									</div>
								</div>
							</div> */}

							{/* Calculation Info */}
							<div
								className="bg-gray-100 rounded text-[11px] text-[var(--muted-fg)]"
								style={{ padding: "5px" }}
							>
								<div className="font-medium mb-1">Configuration:</div>
								<div className="space-y-0.5 font-mono">
									<div>
										• CPU: {energyMetrics.config.cpu_w_per_core}W per core
									</div>
									{energyMetrics.breakdown.gpu_kwh > 0 && (
										<div>
											• GPU: {energyMetrics.config.gpu_w_per_board}W per board
										</div>
									)}
									<div>
										• PUE: {energyMetrics.config.pue} (datacenter efficiency)
									</div>
									<div>• Rate: ${energyMetrics.config.electricity_rate}/kWh</div>
								</div>
							</div>

							{/* <hr className="text-gray-600/80" /> */}

							{/* estimate warning */}
							<div className="flex gap-2 text-indigo-500 text-[10px] 2xl:text-sm items-center">
								<div>
									<TriangleAlert size={16} />
								</div>
								<div>
									This is an <b>approximation</b> based on job data value, actual
									value may vary.
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default EnergyCard;
