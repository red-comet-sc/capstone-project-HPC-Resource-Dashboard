// JobComparisonBar.jsx (Updated)
import React from "react";
import { X, ChartColumnStacked } from "lucide-react";

/**
 * A fixed bar that appears at the bottom of the screen when jobs are selected.
 *
 * @param {Array} selectedIds - Array of selected job IDs.
 * @param {Function} onCompare - Callback when 'Compare' is clicked.
 * @param {Function} onClear - Callback when 'Clear' is clicked.
 */
const JobComparisonBar = ({ selectedIds, onCompare, onClear }) => {
	const count = selectedIds.length;
	const isVisible = count > 0;
	const canCompare = count === 2;

	return (
		<div
			className={`
                fixed bottom-6 left-1/2 w-auto max-w-xl z-50
                transition-all duration-300 ease-in-out
                ${
					isVisible
						? "opacity-100 translate-y-0 -translate-x-1/2"
						: "opacity-0 translate-y-12 -translate-x-1/2 pointer-events-none"
				}
            `}
		>
			<div
				className="bg-[var(--app-fg)] text-[var(--app-bg)] rounded-lg shadow-2xl flex items-center justify-between gap-4"
				style={{ padding: "10px 20px" }}
			>
				{/* Message */}
				<div className="text-sm font-medium">
					{count === 1 && (
						<span className="flex gap-2">
							<span className="font-bold">1 job selected </span>
							<span> | </span>
							<span>Select 1 more job to compare</span>
						</span>
					)}
					{count === 2 && (
						<span className="flex gap-2">
							<span className="font-bold">2 jobs selected (maximum 2) </span>
							<span> | </span>
							<span>Ready to compare</span>
						</span>
					)}
					{/* NEW: Fallback text for count=0
                      This keeps the component's size stable during the fade-out animation,
                      preventing a "janky" shrink effect.
                    */}
					{count === 0 && (
						<span className="opacity-0">
							<strong>No jobs selected.</strong>
						</span>
					)}
				</div>

				{/* Actions */}
				<div className="flex items-center gap-3 flex-shrink-0">
					<div
						onClick={onCompare}
						disabled={!canCompare}
						className={`rounded-sm text-sm font-semibold transition-all flex gap-1 items-center
                                ${
									canCompare
										? "bg-indigo-700/80 hover:bg-blue-700 text-white cursor-pointer"
										: "bg-gray-700 text-gray-400 cursor-not-allowed"
								}
                                `}
						style={{ padding: "4px 8px" }}
					>
						<ChartColumnStacked size={16} />
						Compare
					</div>
					<button
						onClick={onClear}
						title="Clear selection"
						className="text-gray-400 hover:text-white transition-colors"
					>
						<X size={18} />
					</button>
				</div>
			</div>
		</div>
	);
};

export default JobComparisonBar;
