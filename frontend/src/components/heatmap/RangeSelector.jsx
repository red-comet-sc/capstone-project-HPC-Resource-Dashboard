import { React, useState } from "react";
import { BarChart3, RefreshCw } from "lucide-react";

const RangeSelector = ({
	limit,
	onLimitChange,
	onRefresh,
	actualCount = 0,
	options = [10, 20, 50, 80],
	showJobCount = true,
}) => {
	const [isRefreshing, setIsRefreshing] = useState(false);

	const handleRefresh = async () => {
		setIsRefreshing(true);
		try {
			await onRefresh?.();
		} finally {
			setIsRefreshing(false);
		}
	};

	return (
		<div
			className="bg-[var(--card-bg)] rounded-xl shadow-[var(--card-shadow)]"
			style={{ padding: "5px 10px" }}
		>
			<div className="flex items-center justify-between gap-4 flex-wrap">
				{/* Left side - Job count display */}
				{showJobCount && (
					<div className="flex items-center gap-3">
						<div className="flex items-center justify-center w-10 h-10  rounded-lg transition-colors">
							<BarChart3 className="w-5 h-5 text-[var(--color-primary)]" />
						</div>
						<div className="text-left">
							<div className="text-sm font-semibold text-[var(--app-fg)]">
								Showing Jobs
							</div>
							<div className="text-xs text-[var(--muted-fg)]">
								Displaying{" "}
								<span className="font-bold text-[var(--color-primary)]">
									{actualCount}
								</span>{" "}
								of {limit} jobs
							</div>
						</div>
					</div>
				)}

				{/* Right side - Controls */}
				<div className="flex items-center gap-3 flex-wrap">
					{/* Jobs selector */}
					<div className="flex items-center gap-2">
						<label className="text-sm font-medium text-[var(--app-fg)] whitespace-nowrap">
							Jobs to display:
						</label>
						<select
							value={limit}
							onChange={(e) => onLimitChange?.(Number(e.target.value))}
							disabled={isRefreshing}
							className="
						px-3 py-1.5
						bg-[var(--card-bg)] 
						border border-[var(--color-gray-300)]
						rounded-[var(--radius-md)]
						text-sm font-medium 
						text-[var(--app-fg)]
						hover:border-[var(--color-primary)]
						focus:outline-none 
						focus:ring-2 
						focus:ring-[var(--color-primary)] 
						focus:ring-opacity-50
						focus:border-[var(--color-primary)]
						transition-all duration-200
						cursor-pointer 
						disabled:opacity-50 
						disabled:cursor-not-allowed
						shadow-sm
					"
						>
							{options.map((option) => (
								<option key={option} value={option}>
									{option}
								</option>
							))}
						</select>
					</div>

					{/* Refresh button */}
					<button
						onClick={handleRefresh}
						disabled={isRefreshing}
						className="
							flex items-center gap-2
							bg-[var(--card-bg)]
							border border-[var(--color-gray-300)]
							text-sm font-medium
							text-[var(--app-fg)]
							rounded-[var(--radius-md)]
							shadow-sm
							hover:bg-[var(--color-bg-hover)]
							focus:outline-none
							focus:ring-2
							focus:ring-[var(--color-primary)]
							focus:ring-opacity-50
							transition-all duration-200
							cursor-pointer
							disabled:opacity-50
							disabled:cursor-not-allowed
							disabled:hover:bg-[var(--card-bg)]
							disabled:hover:border-[var(--color-gray-300)]
						"
						style={{ padding: "5px 10px" }}
					>
						<RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
						<span>{isRefreshing ? "Refreshing..." : "Refresh"}</span>
					</button>
				</div>
			</div>
		</div>
	);
};

export default RangeSelector;
