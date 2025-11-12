// ExpandableTable.jsx (Updated)
import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import ExpandableTableRow from "./ExpandableTableRows"; // Note: Your filename is ExpandableTableRows.jsx

/**
 * Reusable Table Component
 * @param {string} title - Table title
 * @param {Array} rows - Data rows
 * @param {Array} columns - Column configuration
 * @param {boolean} loading - Loading state
 * @param {string} error - Error message
 * @param {string} emptyMessage - Message when no data
 * @param {node} actions - Optional action buttons/filters to show in header
 * @param {string} className - Additional CSS classes
 * @param {Function} renderExpandedContent - Function to render expanded content
 * @param {Array} selectedJobIds - (NEW) Array of selected row IDs
 * @param {Function} onToggleSelection - (NEW) Callback to toggle row selection
 */
const ExpandableTable = ({
	title = null,
	rows = [],
	columns = [],
	loading = false,
	error = null,
	emptyMessage = "No data found",
	actions = null,
	className = "",
	renderExpandedContent = null,
	// --- NEW PROPS ---
	selectedJobIds = [],
	onToggleSelection = null,
}) => {
	return (
		<div className={`card flex flex-col gap-8 w-full ${className}`}>
			{/* Header */}
			{(title || actions) && (
				<div className="flex justify-between items-center">
					{title && <h3 className="text-xl font-semibold text-gray-900">{title}</h3>}
					{actions && <div className="w-full">{actions}</div>}
				</div>
			)}

			{/* Content */}
			<div className="">
				{/* Error State */}
				{error && (
					// ... (no changes in error state)
					<div className="error-container">
						<AlertCircle size={20} className="error-icon" />
						<div className="error-content">
							<div className="error-message">{error}</div>
							<div className="error-details">
								API_BASE_URL ={" "}
								{import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}
							</div>
						</div>
					</div>
				)}

				{/* Loading State */}
				{loading && rows.length === 0 ? (
					// ... (no changes in loading state)
					<div className="loading-container">
						<div className="loading-content">
							<RefreshCw size={32} className="loading-icon" />
							<span className="loading-text">Loading...</span>
						</div>
					</div>
				) : rows.length === 0 ? (
					/* Empty State */
					// ... (no changes in empty state)
					<div className="empty-container">
						<div className="empty-content">
							<div className="empty-text">{emptyMessage}</div>
						</div>
					</div>
				) : (
					/* Table with Data */
					<div className="table-wrapper">
						<table className="recent-uploads-table">
							{/* Dynamic Column Widths */}
							{(columns.some((col) => col.width) || onToggleSelection) && (
								<colgroup>
									{/* --- NEW: Selection Column --- */}
									{onToggleSelection && (
										<col style={{ width: "2.5rem" }} /> /* w-10 */
									)}
									{/* data cols */}
									{columns.map((col, idx) => (
										<col key={idx} style={{ width: col.width }} />
									))}
								</colgroup>
							)}

							{/* Table Headers */}
							<thead>
								<tr>
									{/* --- NEW: Selection Header (blank) --- */}
									{onToggleSelection && <th className="w-10 pl-4 pr-2"></th>}
									{columns.map((col, idx) => (
										<th key={idx} className={col.headerClassName || ""}>
											{col.header}
										</th>
									))}
								</tr>
							</thead>

							{/* Table Body */}
							<tbody>
								{rows.map((row, rowIdx) => (
									<ExpandableTableRow
										key={row.jobId || rowIdx} // Use unique ID for better performance
										row={row}
										columns={columns}
										renderExpandedContent={renderExpandedContent}
										// --- NEW PROPS ---
										isSelected={selectedJobIds.includes(row.jobId)}
										onToggleSelection={onToggleSelection}
									/>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</div>
	);
};

export default ExpandableTable;
