import React, { useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useJobs } from "../../hooks/useJobListings";
import { useResponsiveTable } from "@/hooks/useMediaQuery";
import { usePageTransition } from "@/hooks/useTablePageTransition";
import { smoothScrollToElement } from "../../utils/scrollUtils";
import { useExpandableRows } from "@/hooks/useExpandableRows";
import {
	JOB_TABLE_COLUMNS,
	COMPACT_JOB_TABLE_COLUMNS,
	getColumnsWithExpand,
} from "./jobListingsTableConfig";
import { JobTableFilters } from "./TableFilters";
import { JobTablePagination } from "./TablePagination";
import { ViewToggleButton } from "./ViewToggleBtn";
import RTable from "../reusables/RTable";
import ExpandableTable from "./ExpandableTable";
import { DropDownMetricsPanel } from "./DropDownMetricsPanel";
import "@/styles/jobExplorerPage.css";

/**
 * Job Listings Table Component
 * Automatically switches between full and compact columns based on window width
 * - Full columns: > 1200px (normal desktop)
 * - Compact columns: ≤ 1200px (split-screen desktop)
 * - Manual toggle button to override auto-detection
 */
const JobListingsTable = () => {
	const navigate = useNavigate();
	const tableRef = useRef(null);

	// responsive table hook
	const { isCompact, toggleView, isNarrowScreen } = useResponsiveTable();
	if (isNarrowScreen) {
		console.log("Is Narrow Screen!");
	}

	// fetch data hook
	const {
		jobs,
		pagination,
		filters,
		isLoading,
		error,
		updateFilters,
		goToPage,
		clearFilters,
		retry,
	} = useJobs();

	// table page smooth transition hook
	// choose cols based on narrow or not, keep memorised unless IsNarrow changes
	const { displayData: displayJobs, isTransitioning } = usePageTransition(jobs, isLoading, 100);

	// Memoize columns with expand icon
	const cols = useMemo(() => {
		const baseColumns = isCompact
			? COMPACT_JOB_TABLE_COLUMNS(navigate)
			: JOB_TABLE_COLUMNS(navigate);

		// Add expand icon column at the beginning
		return getColumnsWithExpand(baseColumns, true); // true = include expand column
	}, [isCompact, navigate]);

	// TODO: row click -> drop down view
	// Render function for expanded content
	// This function is memoized and doesn't cause rerenders
	const renderExpandedContent = useMemo(() => {
		return (job, onClose) => <DropDownMetricsPanel job={job} onClose={onClose} />;
	}, []);

	// / Handle page change with smooth scroll
	const handlePageChange = (page) => {
		// Scroll to table top smoothly
		if (tableRef.current) {
			smoothScrollToElement(tableRef.current, 20);
		}

		// Navigate to new page
		goToPage(page);
	};

	const handleRowClick = (job) => {
		console.log("Navigating to job:", job.jobId);
		// navigate(`/job-explorer/${job.jobId}`);
	};

	return (
		<div className="w-full flex flex-col gap-4" ref={tableRef}>
			{/* toggle btn -> show on narrow screen */}
			<div className="flex text-gray-600 text-sm gap-4">
				{isNarrowScreen && (
					<div className="toggle-div">
						<span className="font-mono font-semibold">Toggle Table View</span>
						<ViewToggleButton
							isCompact={isCompact}
							onToggle={toggleView}
							isNarrowScreen={isNarrowScreen}
						/>
					</div>
				)}
			</div>

			{/* main table container */}
			<div className="card gap-6">
				{/* table */}
				<div
					className={`w-full ${
						!isCompact && isNarrowScreen ? "overflow-x-auto" : ""
					} transition-opacity duration-300 ease-in-out ${
						isTransitioning ? "opacity-50" : "opacity-100"
					}`}
				>
					<ExpandableTable
						rows={jobs}
						columns={cols}
						loading={isLoading}
						error={error}
						emptyMessage="No jobs found matching your filters"
						onRowClick={handleRowClick}
						className={!isCompact && isNarrowScreen ? "min-w-[1200px]" : ""}
						renderExpandedContent={renderExpandedContent}
						actions={
							<JobTableFilters
								filters={filters}
								onFilterChange={updateFilters}
								onClearFilters={clearFilters}
							/>
						}
					/>
				</div>

				{/* Pagination */}
				{!isLoading && !error && jobs.length > 0 && (
					<JobTablePagination pagination={pagination} onPageChange={goToPage} />
				)}

				{/* Error Actions */}
				{error && (
					<div className="error-actions">
						<button onClick={retry} className="btn btn-primary">
							Retry
						</button>
					</div>
				)}
			</div>
		</div>
	);
};

export default JobListingsTable;
