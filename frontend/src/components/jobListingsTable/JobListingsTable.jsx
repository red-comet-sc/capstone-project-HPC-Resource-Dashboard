// JobListingsTable.jsx (Updated)
import React, { useMemo, useRef, useState } from "react"; // Import useState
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

import ExpandableTable from "./ExpandableTable";
import { DropDownMetricsPanel } from "./DropDownMetricsPanel";
import JobComparisonBar from "./JobComparisonBar";
import "@/styles/jobExplorerPage.css";

const JobListingsTable = () => {
	const navigate = useNavigate();
	const tableRef = useRef(null);

	// --- NEW: State for job comparison ---
	const [selectedJobIds, setSelectedJobIds] = useState([]);

	// responsive table hook
	const { isCompact, toggleView, isNarrowScreen } = useResponsiveTable();
	if (isNarrowScreen) {
		// console.log("Is Narrow Screen!");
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
	const { displayData: displayJobs, isTransitioning } = usePageTransition(jobs, isLoading, 100);

	// Memoize columns with expand icon
	const cols = useMemo(() => {
		const baseColumns = isCompact
			? COMPACT_JOB_TABLE_COLUMNS(navigate)
			: JOB_TABLE_COLUMNS(navigate);

		// Add expand icon column at the beginning
		return getColumnsWithExpand(baseColumns, true); // true = include expand column
	}, [isCompact, navigate]);

	// Render function for expanded content
	const renderExpandedContent = useMemo(() => {
		return (job, onClose) => (
			<DropDownMetricsPanel
				job={job}
				onClose={onClose}
				isCompact={isCompact}
				isNarrowScreen={isNarrowScreen}
			/>
		);
	}, [isCompact, isNarrowScreen]);

	// Handle page change with smooth scroll
	const handlePageChange = (page) => {
		if (tableRef.current) {
			smoothScrollToElement(tableRef.current, 20);
		}
		goToPage(page);
	};

	// --- NEW: Handlers for job comparison ---

	/**
	 * Toggles the selection state for a given job ID.
	 * Max 2 jobs can be selected.
	 */
	const handleToggleSelection = (jobId) => {
		setSelectedJobIds((prevSelected) => {
			const isSelected = prevSelected.includes(jobId);
			if (isSelected) {
				// Deselect
				return prevSelected.filter((id) => id !== jobId);
			} else {
				// Select, but only if less than 2 are already selected
				if (prevSelected.length < 2) {
					return [...prevSelected, jobId];
				}
				// If 2 are already selected, just return the previous state
				// (Could also show a toast notification here)
				return prevSelected;
			}
		});
	};

	/**
	 * Clears all selected jobs.
	 */
	const handleClearSelection = () => {
		setSelectedJobIds([]);
	};

	/**
	 * Navigates to the comparison page with the two selected job IDs.
	 */
	const handleCompare = () => {
		if (selectedJobIds.length === 2) {
			// Example route: /jobs/compare/id1/id2
			navigate(`/jobs/compare/${selectedJobIds[0]}/${selectedJobIds[1]}`);
			// Clear selection after navigating
			setSelectedJobIds([]);
		}
	};

	return (
		<div className="w-full flex flex-col gap-4" ref={tableRef}>
			{/* toggle btn -> show on narrow screen */}
			<div className="flex text-gray-600 text-sm gap-4 w-full justify-center">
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
			<div className="card gap-6 min-w-[500px]">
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
						className={
							!isCompact && isNarrowScreen ? "min-w-[1200px]" : "min-w-[500px]"
						}
						renderExpandedContent={renderExpandedContent}
						actions={
							<JobTableFilters
								filters={filters}
								onFilterChange={updateFilters}
								onClearFilters={clearFilters}
								jobs={jobs}
							/>
						}
						// --- NEW PROPS ---
						selectedJobIds={selectedJobIds}
						onToggleSelection={handleToggleSelection}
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

			{/* --- NEW: Comparison Bar --- */}
			{/* This is rendered outside the 'card' so it can be fixed */}
			<JobComparisonBar
				selectedIds={selectedJobIds}
				onCompare={handleCompare}
				onClear={handleClearSelection}
			/>
		</div>
	);
};

export default JobListingsTable;
