import React, { useState, memo } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

/**
 * Expandable Table Row Component
 * Each row manages its own expanded state independently
 * No parent rerenders needed!
 *
 * @param {Object} row - Row data
 * @param {Array} columns - Column definitions
 * @param {Function} renderExpandedContent - Function to render expanded content
 * @param {Function} onRowClick - Optional click handler
 */
const ExpandableTableRow = memo(({ row, columns, renderExpandedContent, onRowClick }) => {
	// Local state - only this row rerenders when toggled
	const [isExpanded, setIsExpanded] = useState(false);

	// Check if first column is expand column
	const hasExpandColumn = columns[0]?.isExpandColumn;

	// Get data columns (exclude expand column)
	const dataColumns = hasExpandColumn ? columns.slice(1) : columns;

	const handleRowClick = (e) => {
		// Don't expand if clicking on a button or link
		if (e.target.closest(".link")) {
			return;
		}

		// Toggle expansion
		setIsExpanded((prev) => !prev);

		// Optional callback
		if (onRowClick) {
			onRowClick(row);
		}
	};

	return (
		<>
			{/* Main Row */}
			<tr
				onClick={handleRowClick}
				className={`
                        cursor-pointer hover:bg-gray-50 transition-colors
                        ${isExpanded ? "bg-gray-50" : ""}
                `}
			>
				{/* Expand/Collapse Icon Cell (if expand column exists) */}
				{hasExpandColumn && renderExpandedContent && (
					<td className={columns[0].cellClassName || "text-center"}>
						<div className="flex items-center justify-center">
							{isExpanded ? (
								<ChevronDown
									size={18}
									className="text-gray-600 transition-transform"
								/>
							) : (
								<ChevronRight
									size={18}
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
					<td colSpan={columns.length + 1} className="p-0">
						<div className="expandable-content">
							{renderExpandedContent(row, () => setIsExpanded(false))}
						</div>
					</td>
				</tr>
			)}
		</>
	);
});

ExpandableTableRow.displayName = "ExpandableTableRow";

export default ExpandableTableRow;
