import React, { useEffect, useState } from "react";

const ResourceWasteAnalysisCard = ({ jobId }) => {
	const [wasteData, setWasteData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	// fetch data
	useEffect(() => {
		const fetchWasteData = async () => {
			try {
				setLoading(true);
				const response = await fetch(
					`http://localhost:8000/jobs/${jobId}/resource-waste-analysis`
				);
				if (!response.ok) {
					throw new Error(`Failed to fetch waste analysis data`);
				}

				const data = await response.json();
				setWasteData(data);
			} catch (e) {
				setError(e.message);
			} finally {
				setLoading(false);
			}
		};

		if (jobId) {
			fetchWasteData();
		}
	}, [jobId]);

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

	if (loading) {
		return (
			<div>
				<div>
					<div></div>
					<p>Loading waste analysis...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div>
				<div>
					<p>Error: {error}</p>
				</div>
			</div>
		);
	}

	if (!wasteData) {
		return null;
	}

	return (
		<div className="card flex flex-col gap-4">
			<div className="table-header">
				<div className="table-header-text">Resource Waste Analysis</div>
				<span
					// TODO: what r the categories?
					className={`table-header-label ${
						wasteData.overall_waste_level === "High" ? `text-red-600` : ""
					}`}
				>
					{wasteData.overall_waste_level} Waste
				</span>
			</div>

			<div className="flex flex-col gap-3 items-center">
				<WasteRow label="CPU Waste" stat={wasteData.cpu_waste_pct} />
				<WasteRow label="Memory Waste" stat={wasteData.memory_waste_pct} />
				<WasteRow label="Walltime Waste" stat={wasteData.walltime_waste_pct} />
				<WasteRow label="SU Waste" stat={wasteData.service_units_waste_pct} />
			</div>
		</div>
	);
};

export default ResourceWasteAnalysisCard;
