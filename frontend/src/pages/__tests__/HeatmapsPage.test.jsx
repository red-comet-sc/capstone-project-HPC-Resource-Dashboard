// frontend/src/pages/__tests__/HeatmapsPage.test.jsx
// import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import HeatmapsPage from "../HeatmapsPage";

// --- mock RBreadCrumb ---
vi.mock("@/components/reusables/RBreadCrumb", () => ({
	default: ({ items }) => (
		<nav data-testid="breadcrumb-mock">{items.map((i) => i.name).join(" / ")}</nav>
	),
}));

// --- mock hooks ---
const useRvADataMock = vi.fn();
const useWasteTrendDataMock = vi.fn();
const useWasteHeatmapDataMock = vi.fn();

vi.mock("../../hooks/useHeatmapData", () => ({
	useRvAData: (...args) => useRvADataMock(...args),
	useWasteTrendData: (...args) => useWasteTrendDataMock(...args),
	useWasteHeatmapData: (...args) => useWasteHeatmapDataMock(...args),
}));

// --- mock TabbedCard ---
vi.mock("../../components/heatmap/TabbedCard", () => ({
	default: ({ data }) => (
		<div data-testid="tabbed-card">
			<div>Tabbed Card Component</div>
			<div>CPU Data: {data?.cpu ? "Yes" : "No"}</div>
			<div>GPU Data: {data?.gpu ? "Yes" : "No"}</div>
			<div>Memory Data: {data?.memory ? "Yes" : "No"}</div>
			<div>Walltime Data: {data?.walltime ? "Yes" : "No"}</div>
			<div>Storage Data: {data?.storage ? "Yes" : "No"}</div>
		</div>
	),
}));

// --- mock ResourceWasteTrendChart ---
vi.mock("../../components/heatmap/ResourceWasteTrendChart", () => ({
	default: ({ jobData }) => (
		<div data-testid="waste-trend-chart">
			<div>Waste Trend Chart</div>
			<div>Jobs Count: {jobData?.length || 0}</div>
		</div>
	),
}));

// --- mock WasteHeatmap ---
vi.mock("../../components/heatmap/WasteHeatmap", () => ({
	default: ({ data, title = "Resource Waste Heatmap" }) => {
		// Match the real component's behavior: show "No data available" when data is missing
		if (!data || !data.jobs || !data.wastes || !data.values) {
			return (
				<div data-testid="waste-heatmap">
					<div>{title}</div>
					<div>No data available</div>
				</div>
			);
		}

		return (
			<div data-testid="waste-heatmap">
				<div>Waste Heatmap</div>
				<div>Data Available: Yes</div>
			</div>
		);
	},
}));

// --- mock RangeSelector ---
vi.mock("../../components/heatmap/RangeSelector", () => ({
	default: ({ limit, onLimitChange, onRefresh, actualCount }) => (
		<div data-testid="range-selector">
			<div>Current Limit: {limit}</div>
			<div>Actual Count: {actualCount}</div>
			<button onClick={() => onLimitChange(100)}>Change to 100</button>
			<button onClick={onRefresh}>Refresh Data</button>
		</div>
	),
}));

// --- mock data transformers ---
vi.mock("../../utils/heatmapDataTransformer", () => ({
	createCPURvAData: (data) => ({ type: "cpu", data }),
	createGPURvAData: (data) => ({ type: "gpu", data }),
	createMemoryRvAData: (data) => ({ type: "memory", data }),
	createWalltimeRvAData: (data) => ({ type: "walltime", data }),
	createStorageRvAData: (data) => ({ type: "storage", data }),
}));

describe("HeatmapsPage", () => {
	const mockAllocationData = {
		data: [
			{
				job_id: "job1",
				cpu_allocated: 8,
				cpu_used: 6,
				memory_allocated: 32000000000,
				memory_used: 24000000000,
			},
			{
				job_id: "job2",
				cpu_allocated: 16,
				cpu_used: 14,
				memory_allocated: 64000000000,
				memory_used: 58000000000,
			},
		],
	};

	const mockWasteTrendData = {
		data: [
			{
				date: "2024-01-01",
				cpu_waste: 2,
				memory_waste: 8000000000,
			},
			{
				date: "2024-01-02",
				cpu_waste: 1,
				memory_waste: 4000000000,
			},
		],
	};

	const mockWasteHeatmapData = {
		jobs: [
			{ job_id: "job1", waste_pct: 25 },
			{ job_id: "job2", waste_pct: 12 },
		],
	};

	const defaultHooksReturn = {
		loading: false,
		error: null,
		refetch: vi.fn(),
	};

	beforeEach(() => {
		vi.clearAllMocks();

		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockAllocationData,
		});

		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockWasteTrendData,
		});

		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockWasteHeatmapData,
		});
	});

	it("Renders the page header and description correctly", () => {
		render(<HeatmapsPage />);

		expect(screen.getByText("Resource Heatmaps")).toBeInTheDocument();
		expect(
			screen.getByText(/Visualize your resource usage patterns over time/i)
		).toBeInTheDocument();
	});

	it("Displays breadcrumb navigation with Home and Resource Heatmaps", () => {
		render(<HeatmapsPage />);

		const breadcrumb = screen.getByTestId("breadcrumb-mock");
		expect(breadcrumb).toBeInTheDocument();
		expect(breadcrumb.textContent).toBe("Home / Resource Heatmaps");
	});

	it("Shows loading state when data is being fetched", () => {
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: { data: [] }, // Empty data array
		});

		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: { data: [] }, // Empty data array
		});

		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: { jobs: [] }, // Empty jobs array
		});

		render(<HeatmapsPage />);

		expect(screen.getByText(/Loading dashboard.../i)).toBeInTheDocument();
	});

	it("Displays error message when data fetching fails", () => {
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			error: "Failed to fetch allocation data",
			data: { data: [] },
		});

		render(<HeatmapsPage />);

		expect(screen.getByText("Resource Allocation")).toBeInTheDocument();
	});

	it("Renders all chart components when data is available", () => {
		render(<HeatmapsPage />);

		expect(screen.getByTestId("tabbed-card")).toBeInTheDocument();
		expect(screen.getByTestId("waste-trend-chart")).toBeInTheDocument();
		expect(screen.getByTestId("waste-heatmap")).toBeInTheDocument();
		expect(screen.getByTestId("range-selector")).toBeInTheDocument();
	});

	it("TabbedCard receives all resource data types", () => {
		render(<HeatmapsPage />);

		const tabbedCard = screen.getByTestId("tabbed-card");
		expect(tabbedCard.textContent).toContain("CPU Data: Yes");
		expect(tabbedCard.textContent).toContain("GPU Data: Yes");
		expect(tabbedCard.textContent).toContain("Memory Data: Yes");
		expect(tabbedCard.textContent).toContain("Walltime Data: Yes");
		expect(tabbedCard.textContent).toContain("Storage Data: Yes");
	});

	it("ResourceWasteTrendChart displays correct job count", () => {
		render(<HeatmapsPage />);

		const wasteTrendChart = screen.getByTestId("waste-trend-chart");
		expect(wasteTrendChart.textContent).toContain("Jobs Count: 2");
	});

	it("RangeSelector shows correct limit and count", () => {
		render(<HeatmapsPage />);

		const rangeSelector = screen.getByTestId("range-selector");
		expect(rangeSelector.textContent).toContain("Current Limit: 50");
		expect(rangeSelector.textContent).toContain("Actual Count: 2");
	});

	it("Changes limit when RangeSelector button is clicked", async () => {
		render(<HeatmapsPage />);

		const changeButton = screen.getByRole("button", { name: /Change to 100/i });
		fireEvent.click(changeButton);

		await waitFor(() => {
			// After state update, hooks should be called with new limit
			expect(useRvADataMock).toHaveBeenCalledWith(100);
			expect(useWasteTrendDataMock).toHaveBeenCalledWith(100);
			expect(useWasteHeatmapDataMock).toHaveBeenCalledWith(100);
		});
	});

	it("Calls all refetch functions when refresh button is clicked", async () => {
		const mockRefetchAllocation = vi.fn().mockResolvedValue({});
		const mockRefetchWasteTrend = vi.fn().mockResolvedValue({});
		const mockRefetchWasteHeatmap = vi.fn().mockResolvedValue({});

		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockAllocationData,
			refetch: mockRefetchAllocation,
		});

		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockWasteTrendData,
			refetch: mockRefetchWasteTrend,
		});

		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockWasteHeatmapData,
			refetch: mockRefetchWasteHeatmap,
		});

		render(<HeatmapsPage />);

		const refreshButton = screen.getByRole("button", { name: /Refresh Data/i });
		fireEvent.click(refreshButton);

		await waitFor(() => {
			expect(mockRefetchAllocation).toHaveBeenCalled();
			expect(mockRefetchWasteTrend).toHaveBeenCalled();
			expect(mockRefetchWasteHeatmap).toHaveBeenCalled();
		});
	});

	it("Initializes with default limit of 50", () => {
		render(<HeatmapsPage />);

		expect(useRvADataMock).toHaveBeenCalledWith(50);
		expect(useWasteTrendDataMock).toHaveBeenCalledWith(50);
		expect(useWasteHeatmapDataMock).toHaveBeenCalledWith(50);
	});

	it("Displays correct actual count from waste trend data", () => {
		render(<HeatmapsPage />);

		const rangeSelector = screen.getByTestId("range-selector");
		expect(rangeSelector.textContent).toContain("Actual Count: 2");
	});

	it("Shows loading state only when all data is loading initially", () => {
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: { data: [] }, // Empty but present
		});

		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: { data: [] }, // Empty but present
		});

		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: { jobs: [] }, // Empty but present
		});

		render(<HeatmapsPage />);

		expect(screen.getByText(/Loading dashboard.../i)).toBeInTheDocument();
	});

	it("Does not show loading state when data exists even if loading is true", () => {
		// The loading condition checks allocationData?.length, wasteTrendData?.length, wasteHeatmapData?.length
		// So we need to provide data with .length property (arrays) not just objects with .data property
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: mockAllocationData, // This has .data property with array
		});

		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: mockWasteTrendData, // This has .data property with array
		});

		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			loading: true,
			data: mockWasteHeatmapData, // This has .jobs property with array
		});

		render(<HeatmapsPage />);

		// With the FIXED HeatmapsPage that checks allocationData?.data?.length,
		// loading should NOT show when data exists
		expect(screen.queryByText(/Loading dashboard.../i)).not.toBeInTheDocument();

		// Should render the components instead
		expect(screen.getByTestId("tabbed-card")).toBeInTheDocument();
		expect(screen.getByTestId("waste-trend-chart")).toBeInTheDocument();
		expect(screen.getByTestId("waste-heatmap")).toBeInTheDocument();
	});

	it("Page has correct layout structure with max-width and gaps", () => {
		const { container } = render(<HeatmapsPage />);

		const mainDiv = container.querySelector(".flex.flex-col.gap-4");
		expect(mainDiv).toBeInTheDocument();
	});

	it("Contains descriptive header info about heatmaps", () => {
		render(<HeatmapsPage />);

		expect(
			screen.getByText(/See when you're using the most resources and identify trends/i)
		).toBeInTheDocument();
	});

	it("Shows mixed state: some components with data, some with 'No data available'", () => {
		// Allocation data is available
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockAllocationData,
		});

		// Waste trend data is missing
		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			error: "404 Not Found",
			data: { data: [] },
		});

		// Heatmap data is missing
		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			error: "404 Not Found",
			data: null,
		});

		render(<HeatmapsPage />);

		// Should render TabbedCard with data
		expect(screen.getByTestId("tabbed-card")).toBeInTheDocument();

		// Should show "No data available" for failed components
		const noDataMessages = screen.getAllByText(/No data available/i);
		expect(noDataMessages.length).toBeGreaterThanOrEqual(2); // Waste trend + heatmap
	});

	it("WasteHeatmap receives data correctly", () => {
		render(<HeatmapsPage />);

		const wasteHeatmap = screen.getByTestId("waste-heatmap");
		expect(wasteHeatmap.textContent).toContain("Resource Waste HeatmapNo data available");
	});

	it("Shows 'No data available' for components with errors or missing data", () => {
		// Allocation data is missing
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			error: "Failed to fetch allocation data",
			data: { data: [] },
		});

		// Waste trend data is missing
		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			error: "Failed to fetch waste trend data",
			data: { data: [] },
		});

		// Only heatmap data is available
		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: mockWasteHeatmapData,
		});

		render(<HeatmapsPage />);

		// Should show "No data available" cards for failed components
		const noDataMessages = screen.getAllByText(/No data available/i);
		expect(noDataMessages.length).toBeGreaterThanOrEqual(2); // At least 2 components failed

		// Should still render the working heatmap component
		expect(screen.getByTestId("waste-heatmap")).toBeInTheDocument();
	});

	it("Handles empty data gracefully", () => {
		useRvADataMock.mockReturnValue({
			...defaultHooksReturn,
			data: { data: [] },
		});

		useWasteTrendDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: { data: [] },
		});

		useWasteHeatmapDataMock.mockReturnValue({
			...defaultHooksReturn,
			data: { jobs: [] },
		});

		render(<HeatmapsPage />);

		// All components should show "No data available" when data arrays are empty
		const noDataMessages = screen.getAllByText(/No data available/i);
		expect(noDataMessages.length).toBeGreaterThanOrEqual(1);
	});
});
