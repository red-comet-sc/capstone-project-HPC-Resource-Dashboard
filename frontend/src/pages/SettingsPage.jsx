// frontend/src/pages/SettingsPage.jsx
import React, { useCallback, useEffect, useMemo, useState } from "react";
import apiClient, { jobsAPI } from "../api/client";
import {
	Trash2,
	ShieldAlert,
	CheckCircle2,
	XCircle,
	Info,
	Settings as SettingsIcon,
	AlertTriangle,
	RefreshCw,
} from "lucide-react";
import RBreadCrumb from "../components/reusables/RBreadCrumb";
import { FilterDropdown } from "../components/jobListingsTable/FilterDropdown";

// Drop-down option: Number of recently uploaded items
const LIMIT_OPTIONS = [
	{ value: "5", label: "5" },
	{ value: "10", label: "10" },
	{ value: "15", label: "15" },
	// { value: "50", label: "50" },
];

const SettingsPage = () => {
	// Recent Job List
	const [rows, setRows] = useState([]);
	const [listLoading, setListLoading] = useState(false);
	const [limit, setLimit] = useState(10);

	// Delete related
	const [selectedJobId, setSelectedJobId] = useState("");
	const [confirm, setConfirm] = useState(false);
	const [deleting, setDeleting] = useState(false);

	// hints
	const [msg, setMsg] = useState(null);
	const [err, setErr] = useState(null);

	const busy = listLoading || deleting;

	const resetFeedback = () => {
		setMsg(null);
		setErr(null);
	};

	const canDelete = useMemo(
		() => !!selectedJobId && confirm && !deleting,
		[selectedJobId, confirm, deleting]
	);

	// Convert to table rows
	const normalize = (item) => {
		const id = String(item.id ?? item.job_id ?? "");
		const info = item.info || item.metadata || {};

		const jobName = info.job_name || "-";
		const project = info.project || "-";

		let resources = "-";
		const res = info.resources;
		if (res) {
			const parts = [];
			if (res.ncpus != null) parts.push(`${res.ncpus} CPUs`);
			if (res.mem_bytes) parts.push(`${res.mem_bytes}`);
			if (res.walltime_seconds) parts.push(`${res.walltime_seconds}`);
			if (parts.length > 0) resources = parts.join(" · ");
		}

		const uploadTime = info.upload_time || info.created_at || "-";
		const waste_level = info.overall_level || "-";

		return { id, jobName, project, resources, uploadTime, waste_level };
	};

	const fmtDateTime = (iso) => {
		if (!iso || iso === "-") return "-";
		try {
			const d = new Date(iso);
			const p = (n) => String(n).padStart(2, "0");
			return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
				d.getHours()
			)}:${p(d.getMinutes())}`;
		} catch {
			return iso;
		}
	};

	// Pull recent jobs
	const fetchRows = useCallback(async () => {
		resetFeedback();
		setListLoading(true);
		try {
			const data = await jobsAPI.listRecent(Math.min(Math.max(limit, 1), 50));
			const list = Array.isArray(data) ? data : data?.items ?? [];
			const normalized = list.map(normalize);
			setRows(normalized);

			setSelectedJobId((prev) => (normalized.some((r) => r.id === prev) ? prev : ""));
		} catch (e) {
			const message = e?.message || "Failed to load recent jobs.";
			setErr(message);
			setRows([]);
			setSelectedJobId("");
		} finally {
			setListLoading(false);
		}
	}, [limit]);

	useEffect(() => {
		fetchRows();
	}, [fetchRows]);

	// Delete the currently selected Job
	const handleDelete = async () => {
		resetFeedback();
		const id = selectedJobId.trim();
		if (!id) {
			setErr("Please select a job to delete.");
			return;
		}
		if (!confirm) {
			setErr("Please tick the confirmation checkbox.");
			return;
		}

		setDeleting(true);
		try {
			await apiClient.jobs.deleteJob(id);
			setMsg(`Job ${id} has been deleted successfully.`);
			setConfirm(false);
			setSelectedJobId("");
			await fetchRows();
		} catch (e) {
			const message =
				e?.response?.data?.detail || e?.message || `Failed to delete job ${id}.`;
			setErr(message);
		} finally {
			setDeleting(false);
		}
	};

	const breadcrumbItems = [
		{ name: "Home", path: "/" },
		{ name: "Settings", path: "/settings" },
	];

	return (
		<div className="flex flex-col gap-6 overflow-auto pb-10">
			<RBreadCrumb items={breadcrumbItems} />

			{/* Header */}
			<div className="header-container">
				<h1 className="header-text flex items-center gap-2">Settings & Data Management</h1>
				<div className="header-info">
					<p className="p-info">
						Review your <strong>recent uploads</strong> and safely delete jobs from the
						database.
					</p>
					<p className="p-info">
						Select a job from the list, confirm deletion, then click{" "}
						<strong>Delete selected job</strong>. This operation is{" "}
						<strong>irreversible</strong>.
					</p>
				</div>
			</div>

			<div className="main-content">
				<div className="card max-w-6xl w-full mx-auto text-left gap-4">
					{/* top warning */}
					<div className="alert alert-warning">
						<ShieldAlert className="w-5 h-5" />
						<div>
							<div className="font-semibold">Deleting jobs is permanent</div>
							<p className="text-sm mt-1">
								Deleting a job will remove its metadata, resource usage, and
								analytics data from the database.
							</p>
							<p className="text-sm mt-1">
								Export any reports you need before deletion.
							</p>
						</div>
					</div>

					{/* Recent uploads + dropdown count */}
					<div
						className="flex flex-wrap items-center justify-between gap-3 bg-gray-200/80 rounded-xl mt-2"
						style={{ padding: "10px" }}
					>
						<div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
							<span className="font-medium">Inspect</span>

							<FilterDropdown
								label=""
								value={String(limit)}
								options={LIMIT_OPTIONS}
								onChange={(val) => setLimit(Number(val) || 10)}
								placeholder="10"
								disabled={busy}
							/>

							<span className="font-medium">Rows in Recent Upload Table</span>
						</div>

						<button
							type="button"
							onClick={fetchRows}
							disabled={busy}
							className="btn btn-secondary flex items-center gap-1 text-sm"
							title="Refresh recent uploads"
						>
							<RefreshCw className={`w-4 h-4 ${listLoading ? "animate-spin" : ""}`} />
							<span>{listLoading ? "Refreshing..." : "Refresh"}</span>
						</button>
					</div>

					{/* list */}
					<div className="w-full overflow-x-auto mt-3">
						<div className="min-w-[720px]">
							<table className="recent-uploads-table">
								<colgroup>
									<col style={{ width: "5%" }} />
									<col style={{ width: "20%" }} />
									<col style={{ width: "15%" }} />
									<col style={{ width: "10%" }} />
									<col style={{ width: "22%" }} />
									<col style={{ width: "15%" }} />
									<col style={{ width: "12%" }} />
								</colgroup>
								<thead>
									<tr>
										<th></th>
										<th>Job ID</th>
										<th>Name</th>
										<th>Project</th>
										<th>Resources</th>
										<th>Upload Time</th>
										<th>Waste</th>
									</tr>
								</thead>
								<tbody>
									{listLoading && (
										<tr>
											<td colSpan={7}>
												<div className="flex items-center justify-center py-6 text-sm text-gray-500 gap-2">
													<RefreshCw className="w-4 h-4 animate-spin" />
													<span>Loading recent uploads...</span>
												</div>
											</td>
										</tr>
									)}

									{!listLoading && rows.length === 0 && !err && (
										<tr>
											<td colSpan={7}>
												<div className="flex flex-col items-center justify-center py-8 text-sm text-gray-500 gap-1">
													<Info className="w-5 h-5" />
													<span>
														No recent uploads found. Try uploading a job
														first.
													</span>
												</div>
											</td>
										</tr>
									)}

									{!listLoading &&
										rows.length > 0 &&
										rows.map((r) => (
											<tr key={r.id}>
												<td>
													<input
														type="checkbox"
														className="cursor-pointer"
														checked={selectedJobId === r.id}
														disabled={deleting}
														onChange={() => {
															setConfirm(false);
															resetFeedback();
															setSelectedJobId((prev) =>
																prev === r.id ? "" : r.id
															);
														}}
													/>
												</td>
												<td>{r.id}</td>
												<td>{r.jobName}</td>
												<td>{r.project}</td>
												<td>{r.resources}</td>
												<td>{fmtDateTime(r.uploadTime)}</td>
												<td>{r.waste_level}</td>
											</tr>
										))}
								</tbody>
							</table>
						</div>
					</div>

					{/* Select information + Confirm + Delete */}
					<div className="flex flex-col gap-3" style={{ marginTop: "10px" }}>
						<div className="flex flex-wrap items-center gap-2 text-sm">
							<span className="font-medium text-gray-700">Selected job:</span>
							{selectedJobId ? (
								<span
									className="inline-flex items-center gap-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs"
									style={{ padding: "2px 5px" }}
								>
									<CheckCircle2 className="w-3 h-3" />
									{selectedJobId}
								</span>
							) : (
								<span className="text-gray-400">No job selected</span>
							)}
						</div>

						<label
							className="flex items-center gap-2 text-sm text-gray-700"
							style={{ marginTop: "10px" }}
						>
							<input
								type="checkbox"
								checked={confirm}
								onChange={(e) => setConfirm(e.target.checked)}
								disabled={deleting}
							/>
							<span>
								I understand that deleting the selected job will permanently remove
								its data from the database.
							</span>
						</label>

						<div className="flex flex-wrap items-center gap-3">
							<button
								type="button"
								className="btn btn-danger flex items-center gap-2"
								onClick={handleDelete}
								disabled={!canDelete}
							>
								<Trash2 className="w-4 h-4" />
								{deleting ? "Deleting..." : "Delete selected job"}
							</button>
							<span className="text-xs text-gray-500 flex items-center gap-1">
								<AlertTriangle className="w-4 h-4 text-amber-500" />
								This cannot be undone.
							</span>
						</div>
					</div>

					{/* Error/Success Message */}
					{err && (
						<div className="alert alert-danger mt-4">
							<XCircle className="w-5 h-5" />
							<div>
								<div className="font-semibold">Failed to perform operation</div>
								<p className="text-sm mt-1 whitespace-pre-wrap">{err}</p>
								<p className="text-xs mt-1 text-gray-600">
									API_BASE_URL ={" "}
									{import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}
								</p>
							</div>
						</div>
					)}

					{msg && (
						<div className="alert alert-success mt-4">
							<CheckCircle2 className="w-5 h-5" />
							<div>
								<div className="font-semibold">Operation succeeded</div>
								<p className="text-sm mt-1">{msg}</p>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default SettingsPage;
