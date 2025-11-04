import React from "react";
import { Search, X, ChevronDown } from "lucide-react";
import { FILTER_OPTIONS } from "./jobListingsTableConfig";

export const JobTableFilters = ({ filters, onFilterChange, onClearFilters }) => {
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
		<div
			className="flex justify-between w-full items-center bg-gray-200/80 rounded-xl h-15"
			style={{ padding: "10px" }}
		>
			{/* Search */}
			<div className="filter-group">
				<div className="flex items-center gap-2">
					<Search size={16} className="search-icon" />
					<input
						type="text"
						placeholder="Search by Job ID, Name, Script..."
						value={filters.search || ""}
						onChange={(e) => onFilterChange({ search: e.target.value })}
						className="w-16 md:w-60 rounded-md focus:outline-none"
						style={{ padding: "5px" }}
					/>
					{filters.search && (
						<button
							onClick={() => onFilterChange({ search: "" })}
							style={{ padding: "5px" }}
							className="hover:text-red-900 rounded-md hover:bg-gray-300"
						>
							<X size={16} />
						</button>
					)}
				</div>
			</div>

			{/* filters + sort */}
			<div className="flex gap-2 md:gap-6">
				{/* Waste Level */}
				<div className="filter-group">
					<label className="filter-label">
						Waste Level
						<ChevronDown size={14} />
					</label>
					<select
						value={filters.overall_waste_level?.[0] || ""}
						onChange={(e) =>
							onFilterChange({
								overall_waste_level: e.target.value ? [e.target.value] : [],
							})
						}
						className="filter-select"
					>
						<option value="">All Levels</option>
						{FILTER_OPTIONS.wasteLevels.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
				</div>

				{/* Status */}
				<div className="filter-group">
					<label className="filter-label">
						Status
						<ChevronDown size={14} />
					</label>
					<select
						value={filters.status?.[0] || ""}
						onChange={(e) =>
							onFilterChange({
								status: e.target.value ? [e.target.value] : [],
							})
						}
						className="filter-select"
					>
						<option value="">All Statuses</option>
						{FILTER_OPTIONS.statuses.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
				</div>

				{/* Project */}
				<div className="filter-group">
					<label className="filter-label">
						Project
						<ChevronDown size={14} />
					</label>
					<select
						value={filters.project || ""}
						onChange={(e) => onFilterChange({ project: e.target.value })}
						className="filter-select"
					>
						<option value="">All Projects</option>
						{FILTER_OPTIONS.projects.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
				</div>

				{/* Sort */}
				<div className="filter-group">
					<label className="filter-label">Sort By</label>
					<select
						value={filters.sort || "newest"}
						onChange={(e) => onFilterChange({ sort: e.target.value })}
						className="filter-select"
					>
						{FILTER_OPTIONS.sortOptions.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
				</div>

				{/* Clear Button */}
				{hasActiveFilters && (
					<div className="filter-group">
						<button onClick={onClearFilters} className="btn btn-secondary">
							<X size={16} /> Clear Filters
						</button>
					</div>
				)}
			</div>
		</div>
	);
};
