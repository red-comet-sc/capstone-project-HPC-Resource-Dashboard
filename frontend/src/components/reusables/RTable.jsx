import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

/**
 * Reusable Table Component
 * @param {string} title - Table title
 * @param {Array} rows - Data rows
 * @param {Array} columns - Column configuration
 * @param {boolean} loading - Loading state
 * @param {string} error - Error message
 * @param {string} emptyMessage - Message when no data
 * @param {function} onRowClick - Callback when row is clicked
 * @param {node} actions - Optional action buttons/filters to show in header
 * @param {string} className - Additional CSS classes
 */
const RTable = ({
	title = null,
	rows = [],
	columns = [],
	loading = false,
	error = null,
	emptyMessage = "No data found",
	onRowClick = null,
	actions = null,
	className = "",
}) => {
	return (
		<div className={`card flex flex-col gap-8 w-full ${className}`}>
			{/* Header */}
			{(title || actions) && (
				<div className="flex justify-between items-center">
					{title && <h3 className="text-xl font-semibold text-gray-900">{title}</h3>}
					{actions && <div className="flex gap-2">{actions}</div>}
				</div>
			)}

			{/* Content */}
			<div className="">
				{/* Error State */}
				{error && (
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
					<div className="loading-container">
						<div className="loading-content">
							<RefreshCw size={32} className="loading-icon" />
							<span className="loading-text">Loading...</span>
						</div>
					</div>
				) : rows.length === 0 ? (
					/* Empty State */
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
							{columns.some((col) => col.width) && (
								<colgroup>
									{columns.map((col, idx) => (
										<col key={idx} style={{ width: col.width }} />
									))}
								</colgroup>
							)}

							{/* Table Headers */}
							<thead>
								<tr>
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
									<tr
										key={row.id || rowIdx}
										onClick={() => onRowClick && onRowClick(row)}
										className={
											onRowClick ? "cursor-pointer hover:bg-gray-50" : ""
										}
									>
										{columns.map((col, colIdx) => (
											<td key={colIdx} className={col.cellClassName || ""}>
												{/* Render cell content */}
												{col.render
													? col.render(row[col.accessor], row, rowIdx)
													: row[col.accessor]}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</div>
	);
};

export default RTable;
