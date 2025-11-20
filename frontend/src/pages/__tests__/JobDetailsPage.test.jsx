// frontend/src/pages/__tests__/JobDetailsPage.test.jsx
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

import JobDetailsPage from "../JobDetailsPage";

// --- mock react-router-dom ---
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
	const actual = await vi.importActual("react-router-dom");
	return {
		...actual,
		useNavigate: () => mockNavigate,
		useParams: () => ({ id: "150844809.gadi-pbs" }),
	};
});

// --- mock hooks ---
const useJobDataMock = vi.fn();
const useCpuTimeSeriesMock = vi.fn();
const useGpuTimeSeriesMock = vi.fn();

vi.mock("../../hooks/useJobData", () => ({
	useJobData: (...args) => useJobDataMock(...args),
	useCpuTimeSeries: (...args) => useCpuTimeSeriesMock(...args),
	useGpuTimeSeries: (...args) => useGpuTimeSeriesMock(...args),
}));

// --- mock RBreadCrumb ---
vi.mock("../../components/reusables/RBreadCrumb", () => ({
	default: ({ items }) => (
		<nav data-testid="breadcrumb-mock">{items.map((i) => i.name).join(" / ")}</nav>
	),
}));

// --- mock other components ---
vi.mock("../../components/jobDetailsPage/JobInfoSection", () => ({
	default: () => <div data-testid="job-info-section">Job Info Section</div>,
}));

vi.mock("../../components/jobDetailsPage/SuggestionCard", () => ({
	default: () => <div data-testid="suggestion-card">Suggestions</div>,
}));

vi.mock("../../components/reusables/RMetricCard", () => ({
	default: ({ title }) => <div data-testid="metric-card">{title}</div>,
}));

vi.mock("../../components/reusables/RPieChart", () => ({
	default: ({ title }) => <div data-testid="pie-chart">{title}</div>,
}));

vi.mock("../../components/jobDetailsPage/CpuUsageLineChart", () => ({
	default: () => <div data-testid="cpu-line-chart">CPU Chart</div>,
}));

vi.mock("../../components/jobDetailsPage/GpuUsageLineChart", () => ({
	default: () => <div data-testid="gpu-line-chart">GPU Chart</div>,
}));

vi.mock("../../components/jobDetailsPage/OtherMetricCards", () => ({
	default: () => <div data-testid="other-metrics">Other Metrics</div>,
}));

vi.mock("../../components/jobDetailsPage/TimeseriesUpload", () => ({
	default: ({ onUploadComplete }) => (
		<button onClick={onUploadComplete}>Upload CPU Timeseries</button>
	),
}));

vi.mock("../../components/jobDetailsPage/NotFoundErrorDisplay", () => ({
	default: ({ jobId }) => <div data-testid="not-found-error">Job {jobId} not found</div>,
}));

vi.mock("../../components/reusables/RErrorDiv", () => ({
	default: ({ title, message, onRetry }) => (
		<div data-testid="error-div">
			<div>{title}</div>
			<div>{message}</div>
			{onRetry && <button onClick={onRetry}>Retry</button>}
		</div>
	),
}));

describe("JobDetailsPage", () => {
	const mockJobData = {
		metaData: {
			job_id: "150844809.gadi-pbs",
			project_name: "Test HPC Job",
			cpu_stats: { pct: 85, ncpus: 8 },
			mem_stats: { used_bytes: 16000000000, mem_bytes: 32000000000 },
			walltime_stats: { used_secs: 3600, req_secs: 7200 },
			storage_stats: { used_bytes: 5000000000, jobfs_bytes: 10000000000 },
		},
		suggestionData: {
			suggestions: ["Reduce CPU allocation", "Optimize memory usage"],
		},
	};

	const defaultCpuTimeSeries = {
		data: [],
		chartData: [],
		stats: {},
		loading: false,
		error: null,
		refetch: vi.fn(),
	};

	const defaultGpuTimeSeries = {
		data: [],
		chartData: [],
		stats: {},
		loading: false,
		error: null,
		refetch: vi.fn(),
	};

	beforeEach(() => {
		vi.clearAllMocks();
		useJobDataMock.mockReturnValue({
			jobData: null,
			loading: false,
			error: null,
			refetch: vi.fn(),
		});
		useCpuTimeSeriesMock.mockReturnValue(defaultCpuTimeSeries);
		useGpuTimeSeriesMock.mockReturnValue(defaultGpuTimeSeries);
	});

	it("Shows loading spinner when job data is being fetched", () => {
		useJobDataMock.mockReturnValue({
			jobData: null,
			loading: true,
			error: null,
			refetch: vi.fn(),
		});

		render(<JobDetailsPage />);

		expect(screen.getByText(/Loading job details.../i)).toBeInTheDocument();
	});

	it("Displays 404 error when job is not found", () => {
		useJobDataMock.mockReturnValue({
			jobData: null,
			loading: false,
			error: "Job not found",
			refetch: vi.fn(),
		});

		render(<JobDetailsPage />);

		expect(screen.getByTestId("not-found-error")).toBeInTheDocument();
		expect(screen.getByText(/Job 150844809.gadi-pbs not found/i)).toBeInTheDocument();
	});

	it("Displays generic error message for other errors", () => {
		useJobDataMock.mockReturnValue({
			jobData: null,
			loading: false,
			error: "Network error occurred",
			refetch: vi.fn(),
		});

		render(<JobDetailsPage />);

		expect(screen.getByTestId("error-div")).toBeInTheDocument();
		expect(screen.getByText(/Error Loading Job Data/i)).toBeInTheDocument();
		expect(screen.getByText(/Network error occurred/i)).toBeInTheDocument();
	});

	it("Successfully renders job details with all metrics when data is loaded", () => {
		useJobDataMock.mockReturnValue({
			jobData: mockJobData,
			loading: false,
			error: null,
			refetch: vi.fn(),
		});

		render(<JobDetailsPage />);

		// Check header
		expect(screen.getByText("Test HPC Job")).toBeInTheDocument();

		// Check breadcrumb
		expect(screen.getByTestId("breadcrumb-mock")).toBeInTheDocument();

		// Check metrics cards are rendered
		const metricCards = screen.getAllByTestId("metric-card");
		expect(metricCards.length).toBeGreaterThan(0);

		// Check pie charts are rendered
		const pieCharts = screen.getAllByTestId("pie-chart");
		expect(pieCharts.length).toBeGreaterThan(0);

		// Check other sections
		expect(screen.getByTestId("job-info-section")).toBeInTheDocument();
		expect(screen.getByTestId("other-metrics")).toBeInTheDocument();
		expect(screen.getByTestId("suggestion-card")).toBeInTheDocument();
	});

	it("Shows CPU timeseries upload button when no CPU timeseries data exists", () => {
		useJobDataMock.mockReturnValue({
			jobData: mockJobData,
			loading: false,
			error: null,
			refetch: vi.fn(),
		});

		useCpuTimeSeriesMock.mockReturnValue({
			...defaultCpuTimeSeries,
			data: [],
		});

		render(<JobDetailsPage />);

		expect(screen.getByRole("button", { name: /Upload CPU Timeseries/i })).toBeInTheDocument();
	});

	it("Displays CPU line chart when CPU timeseries data exists", () => {
		useJobDataMock.mockReturnValue({
			jobData: mockJobData,
			loading: false,
			error: null,
			refetch: vi.fn(),
		});

		useCpuTimeSeriesMock.mockReturnValue({
			...defaultCpuTimeSeries,
			data: [
				{ timestamp: "2024-01-01T00:00:00Z", cpu_usage: 80 },
				{ timestamp: "2024-01-01T00:01:00Z", cpu_usage: 85 },
			],
		});

		render(<JobDetailsPage />);

		expect(screen.getByTestId("cpu-line-chart")).toBeInTheDocument();
	});

	it("Displays GPU metrics and line chart when GPU data exists", () => {
		const jobDataWithGpu = {
			...mockJobData,
			metaData: {
				...mockJobData.metaData,
				gpu_stats: { ngpus: 4, pct: 75 },
			},
		};

		useJobDataMock.mockReturnValue({
			jobData: jobDataWithGpu,
			loading: false,
			error: null,
			refetch: vi.fn(),
		});

		useGpuTimeSeriesMock.mockReturnValue({
			...defaultGpuTimeSeries,
			data: [
				{ timestamp: "2024-01-01T00:00:00Z", gpu_usage: 70 },
				{ timestamp: "2024-01-01T00:01:00Z", gpu_usage: 75 },
			],
		});

		render(<JobDetailsPage />);

		// Check GPU stats are displayed
		expect(screen.getByText(/GPU Stats/i)).toBeInTheDocument();
		expect(screen.getByText(/4/)).toBeInTheDocument();
		expect(screen.getByText(/75%/)).toBeInTheDocument();

		// Check GPU line chart is rendered
		expect(screen.getByTestId("gpu-line-chart")).toBeInTheDocument();
	});

	it("Calls refetch functions when upload is completed", async () => {
		const jobRefetch = vi.fn();
		const cpuRefetch = vi.fn();
		const gpuRefetch = vi.fn();

		useJobDataMock.mockReturnValue({
			jobData: mockJobData,
			loading: false,
			error: null,
			refetch: jobRefetch,
		});

		useCpuTimeSeriesMock.mockReturnValue({
			...defaultCpuTimeSeries,
			refetch: cpuRefetch,
		});

		useGpuTimeSeriesMock.mockReturnValue({
			...defaultGpuTimeSeries,
			refetch: gpuRefetch,
		});

		render(<JobDetailsPage />);

		const uploadBtn = screen.getByRole("button", {
			name: /Upload CPU Timeseries/i,
		});
		uploadBtn.click();

		await waitFor(() => {
			expect(jobRefetch).toHaveBeenCalled();
			expect(cpuRefetch).toHaveBeenCalled();
			expect(gpuRefetch).toHaveBeenCalled();
		});
	});

	it("Does not display suggestions when suggestionData is null", () => {
		const jobDataNoSuggestions = {
			...mockJobData,
			suggestionData: null,
		};

		useJobDataMock.mockReturnValue({
			jobData: jobDataNoSuggestions,
			loading: false,
			error: null,
			refetch: vi.fn(),
		});

		render(<JobDetailsPage />);

		expect(screen.queryByTestId("suggestion-card")).not.toBeInTheDocument();
	});

	it("Displays validation error when metaData is missing", () => {
		useJobDataMock.mockReturnValue({
			jobData: {},
			loading: false,
			error: null,
			refetch: vi.fn(),
		});

		render(<JobDetailsPage />);

		expect(screen.getByTestId("error-div")).toBeInTheDocument();
		expect(screen.getByText(/No Data Available/i)).toBeInTheDocument();
	});
});
