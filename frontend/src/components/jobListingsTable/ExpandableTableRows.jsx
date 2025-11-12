// ExpandableTableRows.jsx (Updated)
import React, { useState, memo } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

/**
 * Expandable Table Row Component
 *
 * @param {Object} row - Row data
 * @param {Array} columns - Column definitions
 * @param {Function} renderExpandedContent - Function to render expanded content
 * @param {boolean} isSelected - (NEW) Whether this row is currently selected
 * @param {Function} onToggleSelection - (NEW) Callback to toggle selection
 */
const ExpandableTableRow = memo(
	({
		row,
		columns,
		renderExpandedContent,
		// --- NEW PROPS ---
		isSelected = false,
		onToggleSelection = null,
	}) => {
		// Local state - only this row rerenders when toggled
		const [isExpanded, setIsExpanded] = useState(false);

		// Check if first column is expand column
		const hasExpandColumn = columns[0]?.isExpandColumn;

		// Get data columns (exclude expand column)
		const dataColumns = hasExpandColumn ? columns.slice(1) : columns;

		// --- NEW: Calculate total columns for colSpan ---
		// This fixes the colSpan to account for the new selection column
		const totalColumns = (onToggleSelection ? 1 : 0) + columns.length;

		const handleRowClick = (e) => {
			// Don't expand if clicking on a button or link
			if (e.target.closest(".link") || e.target.closest("input")) {
				return;
			}

			// Don't expand if clicking on the selection checkbox area (handled by its own onClick)
			// We check closest 'td' for a 'data-selection-cell' attribute
			if (e.target.closest("[data-selection-cell]")) {
				return;
			}

			// Toggle expansion
			setIsExpanded((prev) => !prev);
		};

		return (
			<>
				{/* Main Row */}
				<tr
					onClick={handleRowClick}
					className={`
                        group relative cursor-pointer hover:bg-gray-50 transition-colors
                        ${isExpanded ? "bg-gray-50" : ""}
                        ${
							isSelected
								? "bg-blue-50 hover:bg-blue-100" // Highlight if selected
								: ""
						}
                    `}
				>
					{/* --- NEW: Selection Checkbox Cell --- */}
					{onToggleSelection && (
						<td
							className="w-10 pl-4 pr-2"
							// Add data-attribute to check in parent click handler
							data-selection-cell="true"
							onClick={(e) => {
								e.stopPropagation(); // IMPORTANT: Prevents row expansion
								onToggleSelection(row.jobId);
							}}
						>
							<div
								className={`
                                flex items-center justify-center h-full
                                transition-opacity
                                ${
									isSelected
										? "opacity-100" // Always show if selected
										: "opacity-0 group-hover:opacity-100 focus-within:opacity-100" // Show on hover
								}
                            `}
							>
								<input
									type="checkbox"
									checked={isSelected}
									readOnly // We handle logic on the <td> click
									onClick={(e) => e.stopPropagation()} // Stop propagation on input too
									className="form-checkbox h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
								/>
							</div>
						</td>
					)}

					{/* Expand/Collapse Icon Cell (if expand column exists) */}
					{hasExpandColumn && renderExpandedContent && (
						<td className={columns[0].cellClassName || "text-center"}>
							<div className="flex items-center justify-center">
								{isExpanded ? (
									<ChevronDown
										size={14}
										className="text-gray-600 transition-transform"
									/>
								) : (
									<ChevronRight
										size={14}
										className="text-gray-400 transition-transform"
									/>
								)}
							</div>
						</td>
					)}

					{/* Data Cells */}
					{dataColumns.map((col, colIdx) => (
						<td key={colIdx} className={col.cellClassName || ""}>
							{col.render ? col.render(row[col.accessor], row) : row[col.accessor]}
						</td>
					))}
				</tr>

				{/* Expanded Content Row - Only rendered when expanded */}
				{isExpanded && renderExpandedContent && (
					<tr className="expanded-row">
						{/* --- UPDATED: Correct colSpan --- */}
						<td colSpan={totalColumns} className="p-0">
							<div className="expandable-content">
								{renderExpandedContent(row, () => setIsExpanded(false))}
							</div>
						</td>
					</tr>
				)}
			</>
		);
	}
);

ExpandableTableRow.displayName = "ExpandableTableRow";

export default ExpandableTableRow;
