import { React, useState } from "react";
import RBreadCrumb from "@/components/reusables/RBreadCrumb";
import TabbedCard from "../components/heatmap/TabbedCard";
import ResourceWasteTrendChart from "../components/heatmap/ResourceWasteTrendChart";
import WasteHeatmap from "../components/heatmap/WasteHeatmap";
import RangeSelector from "../components/heatmap/RangeSelector";
import { useRvAData, useWasteTrendData, useWasteHeatmapData } from "../hooks/useHeatmapData";
import {
	createCPURvAData,
	createGPURvAData,
	createWalltimeRvAData,
	createStorageRvAData,
	createMemoryRvAData,
} from "../utils/heatmapDataTransformer";

const HeatmapsPage = () => {
	const [limit, setLimit] = useState(50);

	// Fetch allocation data (existing)
	const {
		data: allocationData,
		loading: allocationLoading,
		error: allocationError,
		refetch: refetchAllocationData,
	} = useRvAData(limit);

	// Fetch waste trend data (new)
	const {
		data: wasteTrendData,
		loading: wasteTrendLoading,
		error: wasteTrendError,
		refetch: refetchWasteTrendData,
	} = useWasteTrendData(limit);

	// fetch waste heatmap data
	const {
		data: wasteHeatmapData,
		loading: wasteHeatmapLoading,
		error: wasteHeatmapError,
		refetch: refetchWasteHeatmapData,
	} = useWasteHeatmapData(limit);

	const loading = allocationLoading || wasteTrendLoading || wasteHeatmapLoading;

	// --- FIXED: Check for data.length properly ---
	const hasAllocationData = allocationData?.data?.length > 0;
	const hasWasteTrendData = wasteTrendData?.data?.length > 0;
	const hasWasteHeatmapData = wasteHeatmapData?.jobs?.length > 0;

	// Show loading only if ALL data sources are loading and have no data yet
	if (loading && !hasAllocationData && !hasWasteTrendData && !hasWasteHeatmapData) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-lg text-slate-600">Loading dashboard...</div>
			</div>
		);
	}

	// --- FIXED: Don't show global error, let individual components handle their errors ---
	// This allows partial page rendering when only some APIs fail

	const ChartData = hasAllocationData
		? {
				cpu: createCPURvAData(allocationData.data),
				gpu: createGPURvAData(allocationData.data),
				memory: createMemoryRvAData(allocationData.data),
				walltime: createWalltimeRvAData(allocationData.data),
				storage: createStorageRvAData(allocationData.data),
		  }
		: null;

	const recordsCount = wasteTrendData?.data?.length || 0;

	const handleRefresh = async () => {
		await refetchAllocationData();
		await refetchWasteTrendData();
		await refetchWasteHeatmapData();
	};

	return (
		<div className="flex flex-col gap-4">
			{/* breadcrumb */}
			<RBreadCrumb items={[{ name: "Home", path: "/" }, { name: "Resource Heatmaps" }]} />
			{/* header text */}
			<div className="header-container">
				<div className="header-text">Resource Heatmaps</div>
				<div className="header-info">
					<p className="p-info">Visualize your resource usage patterns over time.</p>
					<p className="p-info">
						See when you're using the most resources and identify trends in CPU, memory,
						and storage allocation across your jobs.
					</p>
				</div>
			</div>

			<div className="w-full  flex flex-col gap-4 items-center">
				<div className="w-full max-w-[1800px] flex flex-col gap-8">
					{/* Modern Range Selector */}
					<RangeSelector
						limit={limit}
						onLimitChange={setLimit}
						onRefresh={handleRefresh}
						actualCount={recordsCount}
					/>

					{/* card required / allocated - show card with "No data available" if error or no data */}
					{ChartData ? (
						<TabbedCard data={ChartData} />
					) : (
						<div className="card w-full">
							<h2 className="text-lg font-semibold text-[var(--app-fg)] mb-4">
								Resource Allocation
							</h2>
							<div className="flex items-center justify-center h-48 text-slate-500">
								No data available
							</div>
						</div>
					)}

					{/* card waste trend - show card with "No data available" if error or no data */}
					{hasWasteTrendData ? (
						<ResourceWasteTrendChart jobData={wasteTrendData.data} />
					) : (
						<div className="card w-full">
							<h2 className="text-lg font-semibold text-[var(--app-fg)] mb-4">
								Resource Waste Trend
							</h2>
							<div className="flex items-center justify-center h-48 text-slate-500">
								No data available
							</div>
						</div>
					)}

					{/* card job metrics heatmap - the component handles its own "no data" state */}
					<WasteHeatmap data={wasteHeatmapData} />
				</div>
			</div>
		</div>
	);
};

export default HeatmapsPage;
