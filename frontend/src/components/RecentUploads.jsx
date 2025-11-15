import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { RefreshCw, AlertCircle } from "lucide-react";
import { jobsAPI } from "../api/client";
import "../styles/table.css";
import { getWasteLevelClass } from "../utils/classScheme";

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
			Low: "bg-emerald-50 text-emerald-700 ",

			Medium: "bg-amber-50 text-amber-700 ",

			High: "bg-red-50 text-red-700 ",
		};
		return `${map[s] || "bg-gray-50 text-gray-600 border border-gray-200"}`;
	};

	const normalize = async (item) => {
		const id = String(item.id);
		const info = item.info;

		const jobName = info.job_name || "-";
		// TODO: set first char uppercase -> done in css
		const project = info.project || "-";

		// Resource string: prioritize the combination of three fields in info.resources
		let resources = "-";
		const res = info.resources;
		if (res) {
			const parts = [];
			if (res.ncpus != null) parts.push(`${res.ncpus} CPUs`);
			if (res.mem_bytes) parts.push(`${res.mem_bytes}`);
			if (res.walltime_seconds) parts.push(`${res.walltime_seconds}`);
			if (parts.length) resources = parts.join(", ");
		}

		// Time column: use upload_time
		const uploadTime = info.upload_time || "-";

		// Status: The backend has done code->description mapping
		const waste_level = info.overall_level || "-";

		return { id, jobName, project, resources, uploadTime, waste_level };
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
		<div className="card gap-4 w-full md:max-w-6xl">
			{/* Header */}
			<div className="flex justify-between items-center">
				<h3 className="text-xl font-semibold text-gray-900">Recent Uploads</h3>
				<button
					className="btn btn-secondary  transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
					onClick={fetchRows}
					disabled={loading}
					title="Refresh"
				>
					<RefreshCw size={16} className={loading ? "animate-spin" : ""} />
					{loading ? "Refreshing..." : "Refresh"}
				</button>
			</div>

			{/* Content */}
			<div className="card">
				{err && (
					<div className="error-container">
						<AlertCircle size={20} className="error-icon" />
						<div className="error-content">
							<div className="error-message">{err}</div>
							<div className="error-details">
								API_BASE_URL ={" "}
								{import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}
							</div>
						</div>
					</div>
				)}

				{loading && rows.length === 0 ? (
					<div className="loading-container">
						<div className="loading-content">
							<RefreshCw size={32} className="loading-icon" />
							<span className="loading-text">Loading jobs...</span>
						</div>
					</div>
				) : rows.length === 0 ? (
					<div className="empty-container">
						<div className="empty-content">
							<div className="empty-text">No recent upload records found</div>
						</div>
					</div>
				) : (
					<div className="table-wrapper">
						<table className="recent-uploads-table">
							<colgroup>
								<col style={{ width: "10%" }} />
								<col style={{ width: "10%" }} />
								<col style={{ width: "10%" }} />
								<col style={{ width: "25%" }} />
								<col style={{ width: "20%" }} />
								<col style={{ width: "10%" }} />
							</colgroup>

							<thead>
								<tr>
									<th>Job ID</th>
									<th>Name</th>
									<th>Project</th>
									<th>Resources</th>
									<th>Upload Time</th>
									<th>Waste</th>
								</tr>
							</thead>

							<tbody>
								{rows.map((r) => (
									<tr key={r.id} onClick={() => onRowClick(r.id)}>
										<td>{r.id}</td>
										<td className="capitalize">{r.jobName}</td>
										<td>{r.project}</td>
										<td>{r.resources}</td>
										<td>{fmtDateTime(r.uploadTime)}</td>
										<td>
											<span className={getWasteLevelClass(r.waste_level)}>
												{r.waste_level}
											</span>
										</td>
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

export default RecentUploads;
