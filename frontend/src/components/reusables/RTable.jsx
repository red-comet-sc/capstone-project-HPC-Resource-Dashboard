import React from "react";
import {
	flexRender,
	getCoreRowModel,
	getFilteredRowModel,
	getPaginationRowModel,
	getSortedRowModel,
	useReactTable,
} from "@tanstack/react-table";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";

export function RTable({
	columns,
	data,
	onRowClick,
	enableSorting = true,
	enableFiltering = true,
	enablePagination = true,
	pageSize = 10,
	emptyMessage = "No results.",
}) {
	const [sorting, setSorting] = React.useState([]);
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [rowSelection, setRowSelection] = React.useState({});

	const table = useReactTable({
		data,
		columns,
		getCoreRowModel: getCoreRowModel(),
		onSortingChange: enableSorting ? setSorting : undefined,
		getSortedRowModel: enableSorting ? getSortedRowModel() : undefined,
		onColumnFiltersChange: enableFiltering ? setColumnFilters : undefined,
		getFilteredRowModel: enableFiltering ? getFilteredRowModel() : undefined,
		getPaginationRowModel: enablePagination ? getPaginationRowModel() : undefined,
		onRowSelectionChange: setRowSelection,
		state: {
			sorting: enableSorting ? sorting : undefined,
			columnFilters: enableFiltering ? columnFilters : undefined,
			rowSelection,
		},
		initialState: {
			pagination: {
				pageSize: pageSize,
			},
		},
	});

	return (
		<div className="space-y-4">
			{/* Table */}
			<div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
				<div className="overflow-x-auto">
					<table className="w-full">
						<thead>
							{table.getHeaderGroups().map((headerGroup) => (
								<tr key={headerGroup.id} className="border-b border-gray-200">
									{headerGroup.headers.map((header) => (
										<th
											key={header.id}
											className="px-6 py-4 text-left text-sm font-medium text-gray-400"
										>
											{header.isPlaceholder ? null : (
												<div
													className={
														header.column.getCanSort()
															? "flex items-center gap-2 cursor-pointer select-none hover:text-gray-600"
															: ""
													}
													onClick={header.column.getToggleSortingHandler()}
												>
													{flexRender(
														header.column.columnDef.header,
														header.getContext()
													)}
													{header.column.getCanSort() && (
														<span className="ml-auto">
															{header.column.getIsSorted() ===
															"asc" ? (
																<ChevronUp className="h-4 w-4" />
															) : header.column.getIsSorted() ===
															  "desc" ? (
																<ChevronDown className="h-4 w-4" />
															) : (
																<ChevronsUpDown className="h-4 w-4 text-gray-300" />
															)}
														</span>
													)}
												</div>
											)}
										</th>
									))}
								</tr>
							))}
						</thead>
						<tbody>
							{table.getRowModel().rows?.length ? (
								table.getRowModel().rows.map((row) => (
									<tr
										key={row.id}
										onClick={() => onRowClick?.(row.original)}
										className={`border-b border-gray-100 transition-colors ${
											onRowClick
												? "cursor-pointer hover:bg-gray-50/50 group"
												: ""
										}`}
										data-state={row.getIsSelected() && "selected"}
									>
										{row.getVisibleCells().map((cell) => (
											<td
												key={cell.id}
												className="px-6 py-5 text-base text-gray-700"
											>
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext()
												)}
											</td>
										))}
									</tr>
								))
							) : (
								<tr>
									<td
										colSpan={columns.length}
										className="h-40 text-center text-gray-400"
									>
										{emptyMessage}
									</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>
			</div>

			{/* Pagination */}
			{enablePagination && (
				<div className="flex items-center justify-between px-2">
					<div className="flex-1 text-sm text-gray-600">
						{table.getFilteredSelectedRowModel().rows.length > 0 && (
							<span>
								{table.getFilteredSelectedRowModel().rows.length} of{" "}
								{table.getFilteredRowModel().rows.length} row(s) selected.
							</span>
						)}
					</div>
					<div className="flex items-center gap-6">
						<div className="flex items-center gap-2">
							<span className="text-sm text-gray-600">
								Page {table.getState().pagination.pageIndex + 1} of{" "}
								{table.getPageCount()}
							</span>
						</div>
						<div className="flex items-center gap-2">
							<button
								className="px-3 py-1.5 rounded-md border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
								onClick={() => table.previousPage()}
								disabled={!table.getCanPreviousPage()}
							>
								Previous
							</button>
							<button
								className="px-3 py-1.5 rounded-md border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
								onClick={() => table.nextPage()}
								disabled={!table.getCanNextPage()}
							>
								Next
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default RTable;
