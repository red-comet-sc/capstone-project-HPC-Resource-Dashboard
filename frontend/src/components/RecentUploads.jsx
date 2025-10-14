import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, AlertCircle } from "lucide-react";
import { jobsAPI } from "../api/client";

/**
 * RecentUploads
 * Props:
 *  - limit?: number = 10
 *  - onJobClick?: (jobId) => void
 *  - autoRefresh?: boolean = false
 *  - refreshInterval?: number = 30000
 */
const RecentUploads = ({
	limit = 10,
	onJobClick = null,
	autoRefresh = false,
	refreshInterval = 30000,
}) => {
	const navigate = useNavigate();
	const [rows, setRows] = useState([]);
	const [loading, setLoading] = useState(false);
	const [err, setErr] = useState("");

	// ---------- utils ----------
	const fmtDateTime = (iso) => {
		if (!iso) return "-";
		try {
			const d = new Date(iso);
			const p = (n) => String(n).padStart(2, "0");
			return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
				d.getHours()
			)}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
		} catch {
			return String(iso);
		}
	};

	const statusCls = (s) => {
		const map = {
			Completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
			Finished: "bg-emerald-50 text-emerald-700 border border-emerald-200",
			Running: "bg-blue-50 text-blue-700 border border-blue-200",
			Queued: "bg-slate-50 text-slate-600 border border-slate-200",
			Held: "bg-amber-50 text-amber-700 border border-amber-200",
			Suspended: "bg-orange-50 text-orange-700 border border-orange-200",
			Waiting: "bg-slate-50 text-slate-600 border border-slate-200",
			Exiting: "bg-purple-50 text-purple-700 border border-purple-200",
			Moved: "bg-slate-50 text-slate-600 border border-slate-200",
			Failed: "bg-red-50 text-red-700 border border-red-200",
			Timeout: "bg-red-50 text-red-700 border border-red-200",
		};
		return `inline-flex items-center px-3 py-1 rounded-md text-xs font-medium ${
			map[s] || "bg-gray-50 text-gray-600 border border-gray-200"
		}`;
	};

	const normalize = async (item) => {
		const id = String(item.job_id ?? item.id ?? item.jobId ?? item.jobID ?? "");
		const info = item.info || {};

		const project = info.project ?? item.project ?? item.project_name ?? "-";
		const group = info.group ?? item.group ?? item.group_name ?? "-";

		// Resource string: prioritize the combination of three fields in info.resources
		let resources = "-";
		const res = info.resources || item.resources;
		if (res) {
			const parts = [];
			if (res.ncpus != null) parts.push(`${res.ncpus} CPUs`);
			if (res.mem_bytes) parts.push(`${res.mem_bytes}`);
			if (res.walltime_seconds) parts.push(`${res.walltime_seconds}`);
			if (parts.length) resources = parts.join(", ");
		}

		// Time column: use upload_time
		const uploadTime =
			info.upload_time ??
			item.upload_time ??
			item.completed_at ??
			item.completion_time ??
			item.finished_at ??
			null;

		// Status: The backend has done code->description mapping
		const status =
			info.status ??
			item.status ??
			(typeof item.job_state === "string" ? item.job_state : item.job_state?.description) ??
			"Finished";

		const overallLevel = info.overall_level ?? item.overall_level ?? null;

		return { id, project, group, resources, uploadTime, status, overallLevel };
	};

	const fetchRows = async () => {
		setErr("");
		setLoading(true);
		try {
			const data = await jobsAPI.listRecent(Math.min(Math.max(limit, 1), 10));
			const list = Array.isArray(data) ? data : data?.items ?? [];
			const normalized = await Promise.all(list.map(normalize));
			setRows(normalized);
		} catch (e) {
			// Display the detail text of 500 more intuitively
			const msg = e?.message || "Loading failed";
			setErr(msg);
			setRows([]);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchRows();
	}, [limit]);

	useEffect(() => {
		if (!autoRefresh) return;
		const t = setInterval(fetchRows, refreshInterval);
		return () => clearInterval(t);
	}, [autoRefresh, refreshInterval, limit]);

	const onRowClick = (jobId) => {
		onJobClick?.(jobId);
		navigate(`/job-explorer/${jobId}`);
	};

	return (
		<div className="flex flex-col gap-4">
			{/* Header */}
			<div className="px-6 py-5 border-b border-gray-100">
				<div className="flex items-center justify-between">
					<h3 className="text-xl font-semibold text-gray-900">Recent uploads</h3>
					<button
						className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						onClick={fetchRows}
						disabled={loading}
						title="Refresh"
					>
						<RefreshCw size={16} className={loading ? "animate-spin" : ""} />
						{loading ? "Refreshing..." : "Refresh"}
					</button>
				</div>
			</div>

			{/* Content */}
			<div className="px-6 py-4">
				{err && (
					<div className="flex items-start gap-3 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
						<AlertCircle size={20} className="flex-shrink-0 mt-0.5" />
						<div className="flex-1">
							<div className="font-medium">{err}</div>
							<div className="text-xs mt-1 opacity-80">
								API_BASE_URL ={" "}
								{import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}
							</div>
						</div>
					</div>
				)}

				{loading && rows.length === 0 ? (
					<div className="flex items-center justify-center py-20 text-gray-400">
						<div className="flex flex-col items-center gap-3">
							<RefreshCw size={32} className="animate-spin text-gray-300" />
							<span className="text-sm">Loading jobs...</span>
						</div>
					</div>
				) : rows.length === 0 ? (
					<div className="flex items-center justify-center py-20 text-gray-400">
						<div className="text-center">
							<div className="text-sm">No recent upload records found</div>
						</div>
					</div>
				) : (
					<div className="overflow-x-auto -mx-6">
						<div className="inline-block min-w-full align-middle">
							<table className="min-w-full">
								<thead>
									<tr className="border-b border-gray-100">
										<th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
											Job ID
										</th>
										<th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
											Project
										</th>
										<th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
											Group
										</th>
										<th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
											Resources
										</th>
										<th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
											Completion Time
										</th>
										<th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
											Status
										</th>
									</tr>
								</thead>
								<tbody className="divide-y divide-gray-100">
									{rows.map((r) => (
										<tr
											key={r.id}
											className="hover:bg-gray-50 cursor-pointer transition-colors group"
											onClick={() => onRowClick(r.id)}
											title={
												r.overallLevel
													? `Overall waste: ${r.overallLevel}`
													: ""
											}
										>
											<td className="px-6 py-4 whitespace-nowrap">
												<span className="text-sm font-medium text-gray-900 group-hover:text-indigo-600 transition-colors">
													{r.id}
												</span>
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
												{r.project}
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
												{r.group}
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
												{r.resources}
											</td>
											<td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
												{fmtDateTime(r.uploadTime)}
											</td>
											<td className="px-6 py-4 whitespace-nowrap">
												<span className={statusCls(r.status)}>
													{r.status}
												</span>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					</div>
				)}
			</div>
		</div>
	);
};

export default RecentUploads;
