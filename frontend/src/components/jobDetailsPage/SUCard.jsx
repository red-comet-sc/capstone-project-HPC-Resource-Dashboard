import React, { useState } from "react";
import { CircleDollarSign, ChevronDown, ChevronUp, Info } from "lucide-react";
import { getSUCostColor } from "../../utils/classScheme";

const SUCard = ({ suStats }) => {
	const [isInfoExpanded, setIsInfoExpanded] = useState(false);

	return (
		<div className="card other-metric-card text-sm 2xl:text-lg gap-1 relative">
			{/* stats */}
			<div className="flex gap-4 items-center">
				<CircleDollarSign size={24} />
				<div className="flex flex-col gap-1 text-left">
					<div>
						Service Unit Used / Charged:{" "}
						<div>
							<span
								className={`font-semibold ${getSUCostColor(
									suStats.su.total_used,
									suStats.su.total_charged
								)}`}
							>
								{suStats.su.total_used}
							</span>
							{" / "}
							<span className="font-semibold">{suStats.su.total_charged}</span>
						</div>
					</div>
					<div>
						Total Cost: <span className="font-semibold">${suStats.cost.total} AUD</span>
					</div>
					<div>
						<span className="font-semibold">Wasted Cost</span>:{" "}
						<span
							className={`font-semibold ${getSUCostColor(
								suStats.cost.total - suStats.cost.wasted,
								suStats.cost.total
							)}`}
						>
							${suStats.cost.wasted} AUD
						</span>
					</div>
				</div>
			</div>
			<hr className="text-gray-200" />

			{/* Collapsible info section */}
			<div className="flex flex-col relative">
				<button
					onClick={() => setIsInfoExpanded(!isInfoExpanded)}
					className="flex items-center justify-between text-left text-gray-500 hover:text-indigo-900 transition-colors text-xs py-1 px-1 rounded hover:bg-gray-50"
					aria-expanded={isInfoExpanded}
					aria-controls="su-info-section"
				>
					<span className="flex gap-2 items-center">
						<Info size={16} />
						How are Service Units calculated?
					</span>
					{isInfoExpanded ? (
						<ChevronUp size={16} className="flex-shrink-0" />
					) : (
						<ChevronDown size={16} className="flex-shrink-0" />
					)}
				</button>

				{/* Expandable content - absolutely positioned */}
				{isInfoExpanded && (
					<div
						id="su-info-section"
						className="absolute border-t border-gray-200 top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-200"
						style={{ padding: "20px", marginTop: "10px" }}
					>
						<div className="flex flex-col gap-2 text-left text-gray-600 text-xs 2xl:text-base">
							<div>
								<div className="font-medium text-gray-700 mb-1">For CPU Jobs:</div>
								<div
									className="font-mono bg-gray-100 rounded"
									style={{ padding: "4px 8px" }}
								>
									SU = ncpus * walltime (hours) * 2
								</div>
							</div>

							<div>
								<div className="font-medium text-gray-700 mb-1">
									For Memory-Intensive Jobs:
								</div>
								<div
									className="font-mono bg-gray-100 rounded"
									style={{ padding: "4px 8px" }}
								>
									SU = (memory_gb / 4) * walltime (hours) * 2
								</div>
							</div>

							<div>
								<div className="font-medium text-gray-700 mb-1">Cost on Gadi:</div>
								<div
									className="font-mono bg-gray-100 rounded"
									style={{ padding: "4px 8px" }}
								>
									$0.04 per SU (excl. GST)
								</div>
							</div>

							<div
								className="bg-blue-50 border-l-2 border-blue-400 rounded text-blue-700 text-[11px] mt-1"
								style={{ padding: "6px 8px" }}
							>
								<span className="font-medium">Note:</span> You are charged for
								whichever is higher: CPU-based or Memory-based SU
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default SUCard;
