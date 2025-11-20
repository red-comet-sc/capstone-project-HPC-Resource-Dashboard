import React, { useMemo } from "react";
import { Search, X } from "lucide-react";
import { SORT_OPTIONS } from "./jobListingsTableConfig";
import { extractFilterOptions } from "../../utils/filterUtils";
import { FilterDropdown } from "./FilterDropdown";

export const JobTableFilters = ({ filters, onFilterChange, onClearFilters, jobs = [] }) => {
	// Extract dynamic filter options from jobs
	const filterOptions = useMemo(() => extractFilterOptions(jobs), [jobs]);
	// console.log("filter options extracted:", filterOptions);

	// console.log("curr filters:", filters);
	const hasActiveFilters =
		filters.status?.length > 0 ||
		filters.overall_waste_level?.length > 0 ||
		filters.project ||
		filters.search ||
		filters.project_name ||
		filters.job_owner ||
		filters.script ||
		filters.queue;

	return (
		<div>
			<div className="job-table-filters flex-nowrap">
				{/* Search */}
				<div className="filter-search-wrapper">
					<div className="filter-search">
						<Search size={16} className="search-icon" />
						<input
							type="text"
							placeholder="Search Anything ..."
							value={filters.search || ""}
							onChange={(e) => onFilterChange({ search: e.target.value })}
							className="search-input"
						/>
						{filters.search && (
							<button
								onClick={() => onFilterChange({ search: "" })}
								className="search-clear"
								aria-label="Clear search"
							>
								<X size={16} />
							</button>
						)}
					</div>
				</div>

				{/* Filters + Sort */}
				<div className="filter-controls">
					{/* Waste Level Dropdown */}
					<FilterDropdown
						label="Waste Level"
						value={filters.overall_waste_level?.[0] || ""}
						options={filterOptions.wasteLevels}
						onChange={(value) =>
							onFilterChange({
								overall_waste_level: value ? [value] : [],
							})
						}
						placeholder="All Levels"
						disabled={filterOptions.wasteLevels.length === 0}
					/>
					{/* Project Dropdown */}
					<FilterDropdown
						label="Project"
						value={filters.project || ""}
						options={filterOptions.projects}
						onChange={(value) => onFilterChange({ project: value })}
						placeholder="All Projects"
						disabled={filterOptions.projects.length === 0}
					/>
					{/* Queue Dropdown  */}
					{filterOptions.queues.length > 0 && (
						<FilterDropdown
							label="Queue"
							value={filters.queue || ""}
							options={filterOptions.queues}
							onChange={(value) => onFilterChange({ queue: value })}
							placeholder="All Queues"
							disabled={filterOptions.queues.length === 0}
						/>
					)}
					{/* Scripts */}
					{filterOptions.scripts.length > 0 && (
						<FilterDropdown
							label="Script"
							value={filters.script || ""}
							options={filterOptions.scripts}
							onChange={(value) => onFilterChange({ script: value })}
							placeholder="All Scripts"
							disabled={filterOptions.scripts.length === 0}
						/>
					)}
					{/* Sort Dropdown */}
					<FilterDropdown
						label="Sort By"
						value={filters.sort || "newest"}
						options={SORT_OPTIONS}
						onChange={(value) => onFilterChange({ sort: value })}
						placeholder="Newest First"
					/>
				</div>
			</div>
			{/* Clear Button */}
			{hasActiveFilters && (
				<div className="w-full flex justify-center" style={{ paddingTop: "15px" }}>
					<button onClick={onClearFilters} className="btn-clear-filters">
						<X size={16} />
						<span>Clear Filters</span>
					</button>
				</div>
			)}
		</div>
	);
};
