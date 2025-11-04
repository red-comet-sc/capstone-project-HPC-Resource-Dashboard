import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

/**
 * Pagination component for job listings
 */
export const JobTablePagination = ({ pagination, onPageChange }) => {
	const { currentPage, totalPages, totalItems, itemsPerPage, hasNext, hasPrevious } = pagination;

	// Calculate displayed items range
	const startItem = (currentPage - 1) * itemsPerPage + 1;
	const endItem = Math.min(currentPage * itemsPerPage, totalItems);

	// Generate page numbers to display
	const getPageNumbers = () => {
		const pages = [];
		const maxVisible = 5;

		if (totalPages <= maxVisible) {
			// Show all pages
			for (let i = 1; i <= totalPages; i++) {
				pages.push(i);
			}
		} else {
			// Show: 1 ... 4 5 [6] 7 8 ... 40
			pages.push(1);

			if (currentPage > 3) {
				pages.push("...");
			}

			const start = Math.max(2, currentPage - 1);
			const end = Math.min(totalPages - 1, currentPage + 1);

			for (let i = start; i <= end; i++) {
				pages.push(i);
			}

			if (currentPage < totalPages - 2) {
				pages.push("...");
			}

			if (totalPages > 1) {
				pages.push(totalPages);
			}
		}

		return pages;
	};

	if (totalPages <= 1) {
		return null; // Don't show pagination if only 1 page
	}

	return (
		<div className="flex justify-between text-sm p-6">
			{/* Info Text */}
			<div className="text-gray-400">
				Showing {startItem} to {endItem} of {totalItems} jobs
			</div>

			{/* Pagination Controls */}
			<div className="flex gap-2">
				{/* First Page */}
				<button
					onClick={() => onPageChange(1)}
					disabled={!hasPrevious}
					className="pagination-btn"
					aria-label="First page"
					title="First page"
				>
					<ChevronsLeft size={16} />
				</button>

				{/* Previous Page */}
				<button
					onClick={() => onPageChange(currentPage - 1)}
					disabled={!hasPrevious}
					className="pagination-btn"
					aria-label="Previous page"
					title="Previous page"
				>
					<ChevronLeft size={16} />
				</button>

				{/* Page Numbers */}
				<div className="flex gap-2">
					{getPageNumbers().map((page, idx) =>
						page === "..." ? (
							<span key={`ellipsis-${idx}`} className="pagination-ellipsis">
								...
							</span>
						) : (
							<button
								key={page}
								onClick={() => onPageChange(page)}
								className={`page-number-btn ${
									currentPage === page ? "active" : ""
								}`}
								aria-label={`Page ${page}`}
								aria-current={currentPage === page ? "page" : undefined}
							>
								{page}
							</button>
						)
					)}
				</div>

				{/* Next Page */}
				<button
					onClick={() => onPageChange(currentPage + 1)}
					disabled={!hasNext}
					className="pagination-btn"
					aria-label="Next page"
					title="Next page"
				>
					<ChevronRight size={16} />
				</button>

				{/* Last Page */}
				<button
					onClick={() => onPageChange(totalPages)}
					disabled={!hasNext}
					className="pagination-btn"
					aria-label="Last page"
					title="Last page"
				>
					<ChevronsRight size={16} />
				</button>
			</div>
		</div>
	);
};
