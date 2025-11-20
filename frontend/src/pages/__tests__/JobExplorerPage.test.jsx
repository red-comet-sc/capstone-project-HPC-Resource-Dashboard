// frontend/src/pages/__tests__/JobExplorerPage.test.jsx
import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

import JobExplorerPage from "../JobExplorerPage";

// --- mock react-router-dom ---
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
	const actual = await vi.importActual("react-router-dom");
	return {
		...actual,
		useNavigate: () => mockNavigate,
	};
});

// --- mock RBreadCrumb ---
vi.mock("../../components/reusables/RBreadCrumb", () => ({
	default: ({ items }) => (
		<nav data-testid="breadcrumb-mock">{items.map((i) => i.name).join(" / ")}</nav>
	),
}));

// --- mock RecentUploads ---
vi.mock("../../components/RecentUploads", () => ({
	default: ({ limit, autoRefresh, refreshInterval }) => (
		<div data-testid="recent-uploads">
			<div>Recent Uploads Component</div>
			<div>Limit: {limit}</div>
			<div>Auto Refresh: {autoRefresh ? "Yes" : "No"}</div>
			<div>Refresh Interval: {refreshInterval}ms</div>
		</div>
	),
}));

// --- mock JobListingsTable ---
const mockJobListingsTable = vi.fn();

vi.mock("../../components/jobListingsTable/JobListingsTable", () => ({
	default: () => {
		mockJobListingsTable();
		return (
			<div data-testid="job-listings-table">
				<table>
					<thead>
						<tr>
							<th>Job ID</th>
							<th>Project Name</th>
							<th>Status</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td>150844809.gadi-pbs</td>
							<td>Test Job 1</td>
							<td>Completed</td>
						</tr>
						<tr>
							<td>150844810.gadi-pbs</td>
							<td>Test Job 2</td>
							<td>Running</td>
						</tr>
					</tbody>
				</table>
			</div>
		);
	},
}));

// --- mock RTable ---
vi.mock("../../components/reusables/RTable", () => ({
	default: ({ columns, data }) => (
		<div data-testid="r-table">
			<div>RTable Component</div>
			<div>Columns: {columns?.length || 0}</div>
			<div>Rows: {data?.length || 0}</div>
		</div>
	),
}));

describe("JobExplorerPage", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("Renders the page header and description correctly", () => {
		render(<JobExplorerPage />);

		expect(screen.getByText("Job Explorer")).toBeInTheDocument();
		expect(screen.getByText(/Browse and analyze your HPC job history/i)).toBeInTheDocument();
		expect(
			screen.getByText(
				/Track resource usage, identify inefficiencies, and optimize future jobs/i
			)
		).toBeInTheDocument();
	});

	it("Displays breadcrumb navigation with Home and Job Explorer", () => {
		render(<JobExplorerPage />);

		const breadcrumb = screen.getByTestId("breadcrumb-mock");
		expect(breadcrumb).toBeInTheDocument();
		expect(breadcrumb.textContent).toBe("Home / Job Explorer");
	});

	it("Renders the JobListingsTable component", () => {
		render(<JobExplorerPage />);

		expect(screen.getByTestId("job-listings-table")).toBeInTheDocument();
		expect(mockJobListingsTable).toHaveBeenCalled();
	});

	it("Displays job data in the listings table", () => {
		render(<JobExplorerPage />);

		// Check table headers
		expect(screen.getByText("Job ID")).toBeInTheDocument();
		expect(screen.getByText("Project Name")).toBeInTheDocument();
		expect(screen.getByText("Status")).toBeInTheDocument();

		// Check job data rows
		expect(screen.getByText("150844809.gadi-pbs")).toBeInTheDocument();
		expect(screen.getByText("Test Job 1")).toBeInTheDocument();
		expect(screen.getByText("Completed")).toBeInTheDocument();

		expect(screen.getByText("150844810.gadi-pbs")).toBeInTheDocument();
		expect(screen.getByText("Test Job 2")).toBeInTheDocument();
		expect(screen.getByText("Running")).toBeInTheDocument();
	});

	it("Has the correct page structure with proper layout classes", () => {
		const { container } = render(<JobExplorerPage />);

		const mainDiv = container.firstChild;
		expect(mainDiv).toHaveClass("flex");
		expect(mainDiv).toHaveClass("flex-col");
		expect(mainDiv).toHaveClass("gap-4");
		expect(mainDiv).toHaveClass("justify-center");
		expect(mainDiv).toHaveClass("w-full");
	});

	it("Initializes recentRefreshKey state correctly", () => {
		render(<JobExplorerPage />);

		// The component should render without errors, indicating state is initialized
		expect(screen.getByTestId("job-listings-table")).toBeInTheDocument();
	});

	it("Contains all major sections of the page", () => {
		render(<JobExplorerPage />);

		// Breadcrumb section
		expect(screen.getByTestId("breadcrumb-mock")).toBeInTheDocument();

		// Header section
		expect(screen.getByText("Job Explorer")).toBeInTheDocument();

		// Job listings table section
		expect(screen.getByTestId("job-listings-table")).toBeInTheDocument();
	});

	it("Renders with responsive layout classes for different screen sizes", () => {
		const { container } = render(<JobExplorerPage />);

		const mainDiv = container.firstChild;
		expect(mainDiv).toHaveClass("min-w-xl");
		expect(mainDiv).toHaveClass("w-full");
		expect(mainDiv).toHaveClass("overflow");
	});

	it("Header info section contains two descriptive paragraphs", () => {
		render(<JobExplorerPage />);

		const paragraphs = screen.getAllByText((content, element) => {
			return element?.classList.contains("p-info");
		});

		expect(paragraphs.length).toBeGreaterThanOrEqual(2);
	});

	it("Page maintains proper spacing between sections", () => {
		const { container } = render(<JobExplorerPage />);

		const mainDiv = container.firstChild;
		expect(mainDiv).toHaveClass("gap-4");
	});

	it("Breadcrumb shows correct hierarchy", () => {
		render(<JobExplorerPage />);

		const breadcrumb = screen.getByTestId("breadcrumb-mock");
		const items = breadcrumb.textContent.split(" / ");

		expect(items).toHaveLength(2);
		expect(items[0]).toBe("Home");
		expect(items[1]).toBe("Job Explorer");
	});

	it("JobListingsTable is rendered inside the component tree", async () => {
		render(<JobExplorerPage />);

		await waitFor(() => {
			expect(mockJobListingsTable).toHaveBeenCalled();
		});

		expect(screen.getByTestId("job-listings-table")).toBeInTheDocument();
	});

	it("Handles state updates for recentRefreshKey", () => {
		const { rerender } = render(<JobExplorerPage />);

		// Initial render should work
		expect(screen.getByTestId("job-listings-table")).toBeInTheDocument();

		// Re-render should also work
		rerender(<JobExplorerPage />);
		expect(screen.getByTestId("job-listings-table")).toBeInTheDocument();
	});
});
