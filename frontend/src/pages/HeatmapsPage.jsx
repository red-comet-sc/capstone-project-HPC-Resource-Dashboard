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
	const error = allocationError || wasteTrendError || wasteHeatmapError;

	if (
		loading &&
		!allocationData?.length &&
		!wasteTrendData?.length &&
		!wasteHeatmapData?.length
	) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-lg text-slate-600">Loading dashboard...</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className="p-6 bg-red-50 border border-red-200 rounded-lg">
				<div className="font-semibold text-red-800 mb-2">Error Loading Data</div>
				<div className="text-red-600">{error}</div>
			</div>
		);
	}

	const ChartData = {
		cpu: createCPURvAData(allocationData.data),
		gpu: createGPURvAData(allocationData.data),
		memory: createMemoryRvAData(allocationData.data),
		walltime: createWalltimeRvAData(allocationData.data),
		storage: createStorageRvAData(allocationData.data),
	};

	const recordsCount = wasteTrendData.data?.length || 0;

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
					{/* card required / allocated */}
					{/* <ResourceAllocationChart jobData={CPURvAData} /> */}
					<TabbedCard data={ChartData} />
					{/* card waste trend */}
					<ResourceWasteTrendChart jobData={wasteTrendData.data} />
					{/* card job metrics heatmap */}
					<WasteHeatmap data={wasteHeatmapData} />
				</div>
			</div>
		</div>
	);
};

export default HeatmapsPage;
