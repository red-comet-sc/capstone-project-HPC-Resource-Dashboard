import { React, useState } from "react";
import { BarChart3, RefreshCw } from "lucide-react";

const RangeSelector = ({
	limit,
	onLimitChange,
	onRefresh,
	actualCount = 0,
	options = [10, 20, 50, 100, 200],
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
			className={`bg-white rounded-xl shadow-sm shadow-indigo-100/80`}
			style={{ padding: "10px" }}
		>
			<div className="flex items-center justify-between gap-4 flex-wrap">
				{/* Left side - Job count display */}
				{showJobCount && (
					<div className="flex items-center gap-3">
						<div className="flex items-center justify-center w-10 h-10 bg-blue-50 rounded-lg">
							<BarChart3 className="w-5 h-5 text-indigo-600" />
						</div>
						<div className="text-left">
							<div className="text-sm font-semibold text-slate-700">Showing Jobs</div>
							<div className="text-xs text-slate-500">
								Displaying{" "}
								<span className="font-bold text-blue-600">{actualCount}</span> of{" "}
								{limit} jobs
							</div>
						</div>
					</div>
				)}

				{/* Right side - Controls */}
				<div className="flex items-center gap-3">
					{/* Jobs selector */}
					<div className="flex items-center gap-2">
						<label className="text-sm font-medium text-slate-700">
							Jobs to display:
						</label>
						<select
							value={limit}
							onChange={(e) => onLimitChange?.(Number(e.target.value))}
							disabled={isRefreshing}
							className="bg-white border border-gray-300 rounded-md text-sm font-medium text-slate-700 hover:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
							style={{ padding: "2px 5px" }}
						>
							{options.map((option) => (
								<option key={option} value={option}>
									{option}
								</option>
							))}
						</select>
					</div>

					{/* Refresh button */}
					<div
						className="flex gap-2 items-center text-base bg-white shadow-md shadow-indigo-100/80 rounded-md cursor-pointer hover:bg-indigo-200/50 transition-all duration-300"
						style={{ padding: "3px 8px" }}
						onClick={handleRefresh}
						disabled={isRefreshing}
					>
						<RefreshCw size={16} />
						{isRefreshing ? "Refreshing..." : "Refresh"}
					</div>
				</div>
			</div>
		</div>
	);
};

export default RangeSelector;
