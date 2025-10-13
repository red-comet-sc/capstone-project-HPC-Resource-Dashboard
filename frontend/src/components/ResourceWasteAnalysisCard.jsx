import React, { useEffect, useState } from "react";

const ResourceWasteAnalysisCard = ({ data }) => {
	// set each row
	const WasteRow = ({ label, stat }) => {
		const displayStat = stat != "null" ? `${stat}%` : `N/A`;

		return (
			<div className="flex flex-col gap-2 w-full">
				<div className="table-row">
					<span>{label}</span>
					<span>{displayStat}</span>
				</div>
				<hr className="text-indigo-200" />
			</div>
		);
	};

	if (!data) {
		return null;
	}

	return (
		<div className="card flex flex-col gap-4">
			<div className="table-header">
				<div className="table-header-text">Resource Waste Analysis</div>
				<span
					// TODO: what r the categories?
					className={`table-header-label ${
						data.overall_waste_level === "High"
							? "text-red-600"
							: data.overall_waste_level === "Medium"
							? "text-yellow-600"
							: data.overall_waste_level === "Low"
							? "text-green-600"
							: "text-gray-600"
					}`}
				>
					{data.overall_waste_level} Waste
				</span>
			</div>

			<div className="flex flex-col gap-3 items-center">
				<WasteRow label="CPU Waste" stat={data.cpu_waste_pct} />
				<WasteRow label="Memory Waste" stat={data.memory_waste_pct} />
				<WasteRow label="Walltime Waste" stat={data.walltime_waste_pct} />
				<WasteRow label="SU Waste" stat={data.service_units_waste_pct} />
			</div>
		</div>
	);
};

export default ResourceWasteAnalysisCard;
