import { useState, useCallback } from "react";

/**
 * Hook to manage expandable table rows
 * @returns {Object} { expandedRows, toggleRow, isRowExpanded, collapseAll }
 */
export const useExpandableRows = () => {
	// Set of expanded row IDs
	const [expandedRows, setExpandedRows] = useState(new Set());

	/**
	 * Toggle a row's expanded state
	 * @param {string|number} rowId - Unique row identifier
	 */
	const toggleRow = useCallback((rowId) => {
		setExpandedRows((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(rowId)) {
				newSet.delete(rowId); // Collapse
			} else {
				newSet.add(rowId); // Expand
			}
			return newSet;
		});
	}, []);

	/**
	 * Check if a row is expanded
	 * @param {string|number} rowId - Row identifier
	 * @returns {boolean}
	 */
	const isRowExpanded = useCallback(
		(rowId) => {
			return expandedRows.has(rowId);
		},
		[expandedRows]
	);

	/**
	 * Collapse all rows
	 */
	const collapseAll = useCallback(() => {
		setExpandedRows(new Set());
	}, []);

	return {
		expandedRows,
		toggleRow,
		isRowExpanded,
		collapseAll,
	};
};
