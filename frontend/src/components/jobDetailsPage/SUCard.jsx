import React, { useState } from "react";
import { CircleDollarSign, ChevronDown, ChevronUp, Info, TriangleAlert } from "lucide-react";
import { getSUCostColor } from "../../utils/classScheme";

const SUCard = ({ metaData }) => {
	const [isInfoExpanded, setIsInfoExpanded] = useState(false);

	const GADI_COST = 0.04;

	return (
		<div className="card other-metric-card text-sm 2xl:text-lg gap-1 relative">
			{/* stats */}
			<div className="flex gap-4 items-center">
				<CircleDollarSign size={24} />
				<div className="flex flex-col gap-1 text-left">
					<div>
						Service Unit Used:{" "}
						<span className={`font-semibold`}>{metaData.service_unit.toFixed(2)}</span>
					</div>
					<div>
						Total Cost:{" "}
						<span className="font-semibold">
							${(GADI_COST * metaData.service_unit).toFixed(2)} AUD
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
						className="absolute border border-gray-200 top-full left-0 right-0 mt-1 bg-[var(--app-bg)] rounded-lg shadow-lg z-50 animate-in fade-in slide-in-from-top-2 duration-200"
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

							<div className="space-y-2">
								<div className="font-medium text-gray-700">Cost on Gadi:</div>
								<div
									className="font-mono bg-gray-100 rounded"
									style={{ padding: "5px 7px" }}
								>
									$0.04 per SU (excl. GST)
								</div>
								<div className="text-xs text-gray-500" style={{ marginTop: "5px" }}>
									<div>Last updated: 14 Nov 2025</div>
									<div>
										For the most accurate calculation, please refer to the{" "}
										<a
											href="https://nci.org.au/users/nci-terms-and-conditions-access#Value"
											className="text-blue-600 hover:text-blue-800 underline"
											target="_blank"
											rel="noopener noreferrer"
										>
											official NCI website
										</a>
									</div>
								</div>
							</div>

							<div
								className="bg-[var(--color-bg-blue)] border-l-2 border-blue-400 rounded text-[var(--color-text-blue)] text-[11px] mt-1"
								style={{ padding: "6px 8px" }}
							>
								<span className="font-medium">Note:</span> You are charged for
								whichever is higher: CPU-based or Memory-based SU
							</div>
							<hr />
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

export default SUCard;
