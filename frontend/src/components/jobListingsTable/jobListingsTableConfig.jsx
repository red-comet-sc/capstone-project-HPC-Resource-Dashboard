import React, { useNavigate } from "react";
import { formatDateTime, extractUsername } from "@/utils/tableDataFormatters";
import { getWasteLevelClass, getStatusClass } from "@/utils/classScheme";
import { render } from "@testing-library/react";
import { formatShortDate } from "../../utils/tableDataFormatters";
import { Link } from "react-router-dom";

/**
 * Expand/Collapse Icon Column
 * Special column that handles row expansion
 */
export const EXPAND_ICON_COLUMN = {
	accessor: "_expand", // Special accessor (not in data)
	header: "", // Empty header
	width: "40px", // Fixed width
	minWidth: "40px",
	maxWidth: "40px",
	headerClassName: "job-listings-table-header",
	cellClassName: "job-listings-table-row",
	// This column has special rendering handled by ExpandableTableRow
	isExpandColumn: true,
};

/**
 * Column definitions for job listings table
 * Configuration separated from component logic
 */
export const JOB_TABLE_COLUMNS = (navigate) => [
	{
		header: "Job ID",
		headerClassName: "job-listings-table-header",
		accessor: "jobId",
		width: "10%",
		render: (value) => (
			<span
				className="link font-mono job-listings-table-row underline hover:text-indigo-800"
				title={value}
				onClick={() => {
					navigate(`/job-explorer/${value}`);
				}}
			>
				{value}
			</span>
		),
	},
	{
		header: "Job Name",
		headerClassName: "job-listings-table-header",
		accessor: "project_name",
		width: "20%",
		render: (value, row) => (
			<div className="flex flex-col cursor-default" title={value}>
				<span className="job-listings-table-row truncate font-medium ">{value}</span>
				<span className="text-xs text-gray-500">{row.project}</span>
			</div>
		),
	},
	{
		header: "Script",
		headerClassName: "job-listings-table-header",
		accessor: "job_script",
		width: "20%",
		render: (value) => (
			<span className="font-mono text-gray-600 job-listings-table-row" title={value}>
				{value}
			</span>
		),
	},
	{
		header: "Queue",
		headerClassName: "job-listings-table-header",
		accessor: "queue",
		width: "10%",
		render: (value) => (
			<span className="job-listings-table-row" title={value}>
				{value}
			</span>
		),
	},
	{
		header: "Start Time",
		headerClassName: "job-listings-table-header",
		accessor: "start_time",
		width: "12%",
		render: (value) => (
			<span className="job-listings-table-row" title={formatDateTime(value)}>
				{formatShortDate(value)}
			</span>
		),
	},
	{
		header: "Owner",
		headerClassName: "job-listings-table-header",
		accessor: "job_owner",
		width: "10%",
		render: (value) => (
			<span className="cursor-default job-listings-table-row" title={value}>
				{extractUsername(value)}
			</span>
		),
	},
	{
		header: "Waste Level",
		accessor: "overall_waste_level",
		width: "12%",
		headerClassName: "job-listings-table-header",
		cellClassName: "job-listings-table-row",
		render: (value) => <span className={getWasteLevelClass(value)}>{value}</span>,
	},
	{
		header: "Status",
		accessor: "status",
		width: "13%",
		headerClassName: "job-listings-table-header",
		cellClassName: "job-listings-table-row",
		render: (value) => <span className={getStatusClass(value)}>{value}</span>,
	},
];

/**
 * Compact column configuration for smaller screens
 */
export const COMPACT_JOB_TABLE_COLUMNS = (navigate) => [
	{
		header: "Job ID",
		headerClassName: "job-listings-table-header",
		accessor: "jobId",
		width: "20%",
		render: (value) => (
			<span
				className="font-mono job-listings-table-row underline hover:text-indigo-800"
				title={value}
				onClick={() => {
					navigate(`/job-explorer/${value}`);
				}}
			>
				{value}
			</span>
		),
	},
	{
		header: "Start Time",
		headerClassName: "job-listings-table-header",
		accessor: "start_time",
		width: "20%",
		render: (value) => (
			<span className="job-listings-table-row" title={formatDateTime(value)}>
				{formatShortDate(value)}
			</span>
		),
	},
	{
		header: "Queue",
		headerClassName: "job-listings-table-header",
		accessor: "queue",
		width: "15%",
		render: (value) => (
			<span className="job-listings-table-row" title={value}>
				{value}
			</span>
		),
	},
	{
		header: "Waste Level",
		accessor: "overall_waste_level",
		width: "20%",
		headerClassName: "job-listings-table-header",
		cellClassName: "job-listings-table-row",
		render: (value) => <span className={getWasteLevelClass(value)}>{value}</span>,
	},
	{
		header: "Status",
		accessor: "status",
		width: "20%",
		headerClassName: "job-listings-table-header",
		cellClassName: "job-listings-table-row",
		render: (value) => <span className={getStatusClass(value)}>{value}</span>,
	},
];

/**
 * Get columns with expand icon column prepended
 * @param {Array} columns - Base columns
 * @param {boolean} includeExpand - Whether to include expand column
 * @returns {Array} Columns with expand column if needed
 */
export const getColumnsWithExpand = (columns, includeExpand = true) => {
	if (!includeExpand) {
		return columns;
	}
	return [EXPAND_ICON_COLUMN, ...columns];
};

/**
 * Filter options configuration
 */
export const FILTER_OPTIONS = {
	wasteLevels: [
		{ value: "Low", label: "🟢 Low", emoji: "🟢" },
		{ value: "Medium", label: "🟡 Medium", emoji: "🟡" },
		{ value: "High", label: "🔴 High", emoji: "🔴" },
	],
	statuses: [
		{ value: "completed", label: "✅ Completed", emoji: "✅" },
		{ value: "failed", label: "❌ Failed", emoji: "❌" },
		{ value: "timeout", label: "⏱️ Timeout", emoji: "⏱️" },
	],
	projects: [
		{ value: "fy29", label: "fy29" },
		{ value: "abl2", label: "abl2" },
		{ value: "wx78", label: "wx78" },
		{ value: "gb02", label: "gb02" },
		{ value: "ml45", label: "ml45" },
	],
	sortOptions: [
		{ value: "newest", label: "⬇️ Newest First" },
		{ value: "oldest", label: "⬆️ Oldest First" },
		{ value: "waste_desc", label: "🔴 Most Wasteful" },
		{ value: "waste_asc", label: "🟢 Most Efficient" },
		{ value: "project_az", label: "📁 Project A-Z" },
	],
};
