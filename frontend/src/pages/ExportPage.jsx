import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Printer,
	FileText,
	GitCompare,
	Link as LinkIcon,
	Info,
	AlertCircle,
	CheckCircle2,
	RefreshCw,
	SquareArrowOutUpRight,
} from "lucide-react";
import RBreadCrumb from "../components/reusables/RBreadCrumb";
import { jobsAPI } from "../api/client";
import "../styles/table.css";

const ROUTES = {
	"job-explorer": {
		label: "Job Explorer",
		buildPath: (params) => {
			const id = (params?.jobId || "").trim();
			return id ? `/job-explorer/${encodeURIComponent(id)}` : null;
		},
	},
	"job-comparison": {
		label: "Job Comparison",
		buildPath: (params) => {
			const a = (params?.jobIdA || "").trim();
			const b = (params?.jobIdB || "").trim();
			if (!a || !b) return null;
			return `/jobs/compare/${encodeURIComponent(a)}/${encodeURIComponent(b)}`;
		},
	},
};

const RECENT_LIMIT = 10;

// Convert the job structure returned by the backend into a single row of a table.
const normalizeJob = (item) => {
	if (!item) return null;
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
		if (parts.length) resources = parts.join(" · ");
	}

	const uploadTime = info.upload_time || info.created_at || "-";
	const waste_level = info.overall_level || "-";

	return { id, jobName, project, resources, uploadTime, waste_level };
};

const formatDateTime = (iso) => {
	if (!iso || iso === "-") return "-";
	try {
		const d = new Date(iso);
		const p = (n) => String(n).padStart(2, "0");
		return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(
			d.getMinutes()
		)}`;
	} catch {
		return iso;
	}
};

const ExportPage = () => {
	// Target page: Job Explorer / Job Comparison
	const [target, setTarget] = useState("job-explorer");

	// Select mode: Manual input / Recently uploaded list
	const [mode, setMode] = useState("manual"); // "manual" | "recent"

	// manual mode
	const [jobId, setJobId] = useState("");
	const [jobIdA, setJobIdA] = useState("");
	const [jobIdB, setJobIdB] = useState("");

	// Recently uploaded
	const [rows, setRows] = useState([]);
	const [listLoading, setListLoading] = useState(false);
	const [listErr, setListErr] = useState("");
	const [selectedRecentId, setSelectedRecentId] = useState("");
	const [selectedCompareIds, setSelectedCompareIds] = useState([]);

	// Print related
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	const iframeRef = useRef(null);
	const [iframeKey, setIframeKey] = useState(0);
	const [printUrl, setPrintUrl] = useState(null);

	const origin = typeof window !== "undefined" && window.location ? window.location.origin : "";

	const effectiveIds = useMemo(() => {
		if (mode === "manual") {
			return {
				jobId: jobId.trim(),
				jobIdA: jobIdA.trim(),
				jobIdB: jobIdB.trim(),
			};
		}
		// mode === "recent"
		if (target === "job-explorer") {
			return {
				jobId: selectedRecentId.trim(),
			};
		}

		const [a = "", b = ""] = selectedCompareIds;
		return {
			jobIdA: a.trim(),
			jobIdB: b.trim(),
		};
	}, [mode, target, jobId, jobIdA, jobIdB, selectedRecentId, selectedCompareIds]);

	const previewUrl = useMemo(() => {
		const def = ROUTES[target];
		if (!def || !origin) return null;

		const path = def.buildPath(effectiveIds);
		if (!path) return null;

		const url = new URL(path, origin);
		url.searchParams.set("print", "1");
		return url.toString();
	}, [target, effectiveIds, origin]);

	const resetSelection = () => {
		setSelectedRecentId("");
		setSelectedCompareIds([]);
	};

	const fetchRecent = useCallback(async () => {
		setListErr("");
		setListLoading(true);
		try {
			const data = await jobsAPI.listRecent(RECENT_LIMIT);
			const list = Array.isArray(data) ? data : data?.items ?? [];
			const normalized = list.map(normalizeJob).filter(Boolean);
			setRows(normalized);
		} catch (e) {
			setRows([]);
			setListErr(e?.message || "Failed to load recent uploads.");
		} finally {
			setListLoading(false);
		}
	}, []);

	useEffect(() => {
		if (mode === "recent") {
			fetchRecent();
		}
	}, [mode, fetchRecent]);

	useEffect(() => {
		setError("");
	}, [target, mode]);

	const validate = () => {
		if (target === "job-explorer") {
			const id = effectiveIds.jobId;
			if (!id) return "Please enter or select a Job ID.";
			return null;
		}
		if (target === "job-comparison") {
			const a = effectiveIds.jobIdA;
			const b = effectiveIds.jobIdB;
			if (!a || !b) return "Please enter or select two Job IDs for comparison.";
			if (a === b) return "The two Job IDs for comparison must be different.";
			return null;
		}
		return "Unknown export target.";
	};

	const handlePrint = useCallback(() => {
		setError("");
		const validationError = validate();
		if (validationError) {
			setError(validationError);
			return;
		}
		if (!previewUrl) {
			setError("Unable to build the preview URL.");
			return;
		}
		setBusy(true);
		setPrintUrl(previewUrl);
		setIframeKey((k) => k + 1);
	}, [previewUrl, validate]);

	// Injecting `@media print` into the print mode removes the height limit.
	const injectPrintStyles = (doc) => {
		if (!doc) return;
		const style = doc.createElement("style");
		style.setAttribute("data-injected-print", "1");
		style.textContent = `
      @media print {
        html, body, #root {
          height: auto !important;
          overflow: visible !important;
        }
        .app, .content {
          height: auto !important;
          max-height: none !important;
          overflow: visible !important;
        }
        [class*="h-screen"],
        [class*="min-h-screen"],
        [class*="overflow-auto"],
        [class*="overflow-y-auto"] {
          height: auto !important;
          min-height: 0 !important;
          overflow: visible !important;
        }
        .card, .chart, canvas, svg {
          break-inside: avoid;
          page-break-inside: avoid;
        }
      }
    `;
		doc.head.appendChild(style);
	};

	// Unfold all collapsible elements to ensure complete information is displayed when printing.
	const expandAndWarmUp = (win, doc) => {
		if (!doc) return;
		const details = doc.querySelectorAll("details");
		details.forEach((el) => (el.open = true));

		// If there is a collapse button, trigger an expand button by clicking it.
		const toggleButtons = doc.querySelectorAll("[data-toggle]");
		toggleButtons.forEach((btn) => {
			if (btn.getAttribute("aria-expanded") === "false") {
				btn.click();
			}
		});
	};

	const snapshotCanvasesForPrint = async (win, doc) => {
		if (!win || !doc) return;

		const canvases = Array.from(doc.querySelectorAll("canvas"));
		if (!canvases.length) {
			return; // No need to process if there are no charts
		}

		// Wait two frames to ensure that Chart.js has finished drawing the graph.
		await new Promise((resolve) => {
			const raf = () => win.requestAnimationFrame(() => win.requestAnimationFrame(resolve));
			raf();
		});

		canvases.forEach((cv) => {
			try {
				// Some canvases don't have dimensions yet, skip them for now.
				const rect = cv.getBoundingClientRect();
				if (!rect.width || !rect.height) {
					return;
				}

				const url = cv.toDataURL("image/png");
				const img = doc.createElement("img");
				img.src = url;
				img.style.maxWidth = "100%";
				img.style.height = "auto";

				// Fixed size to prevent deformation during printing
				img.width = Math.round(rect.width);
				img.height = Math.round(rect.height);

				// Replace the original canvas with the generated image.
				cv.replaceWith(img);
			} catch (e) {
				// Skip security errors (cross-domain, etc.) without affecting other canvases.
				console.warn("Canvas snapshot failed:", e);
			}
		});
	};

	const waitUntilSettledThenPrint = async (
		win,
		doc,
		{ minWaitMs = 1600, pollMs = 250, stableTimes = 4 }
	) => {
		const start = performance.now();
		let last = -1;
		let stableCount = 0;

		if (doc?.fonts?.ready) {
			try {
				await doc.fonts.ready;
			} catch {}
		}
		const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
		await sleep(minWaitMs);

		while (true) {
			const cur = doc.body.scrollHeight;
			if (cur === last) stableCount += 1;
			else {
				stableCount = 0;
				last = cur;
			}
			if (stableCount >= stableTimes) break;
			await sleep(pollMs);
			if (performance.now() - start > 15000) break;
		}

		// Before actually printing, convert all canvases to IMG.
		await snapshotCanvasesForPrint(win, doc);

		win.focus();
		win.print();
		setBusy(false);
	};

	const onIframeLoad = useCallback(async () => {
		const iframe = iframeRef.current;
		if (!iframe) return;
		const win = iframe.contentWindow;
		const doc = iframe.contentDocument || win.document;
		if (!win || !doc) {
			setError("Cannot access iframe document.");
			setBusy(false);
			return;
		}

		try {
			injectPrintStyles(doc);
			expandAndWarmUp(win, doc);

			await waitUntilSettledThenPrint(win, doc, {
				minWaitMs: 1800,
				pollMs: 250,
				stableTimes: 4,
			});
		} catch (e) {
			setError(e?.message || "Failed to prepare print.");
			setBusy(false);
		}
	}, []);

	const breadcrumbItems = [
		{ name: "Home", path: "/" },
		{ name: "Export", path: "/export" },
	];

	const handleRecentRowClick = (id) => {
		if (mode !== "recent") return;

		if (target === "job-explorer") {
			setSelectedRecentId((prev) => (prev === id ? "" : id));
			return;
		}

		// Job comparison: only select a maximum of 2.
		setSelectedCompareIds((prev) => {
			if (prev.includes(id)) {
				return prev.filter((x) => x !== id);
			}
			if (prev.length >= 2) {
				setError("You can select at most 2 jobs for comparison.");
				return prev;
			}
			setError("");
			return [...prev, id];
		});
	};

	const isRowSelected = (id) => {
		if (target === "job-explorer") {
			return selectedRecentId === id;
		}
		return selectedCompareIds.includes(id);
	};

	return (
		<div className="flex flex-col gap-6 overflow-auto pb-10">
			<RBreadCrumb items={breadcrumbItems} />

			{/* Header */}
			<div className="header-container">
				<h1 className="header-text flex items-center gap-2">PDF Export</h1>
				<div className="header-info">
					<p className="p-info">
						Generate PDF reports for <b>individual job performance</b> or{" "}
						<b>side-by-side job comparisons</b>.
					</p>
					<p className="p-info">
						<b>Job selection</b>: Enter IDs manually or select from the Recent Uploads
						table below.
					</p>
				</div>
			</div>

			<div className="main-content">
				<div className="card max-w-6xl w-full mx-auto text-left gap-4">
					{/* Switch to target page */}
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex flex-wrap items-center gap-2">
							<span className="text-sm font-medium text-gray-700">Target view</span>
							<button
								type="button"
								className={`btn btn-sm flex items-center gap-2 ${
									target === "job-explorer" ? "btn-primary" : "btn-secondary"
								}`}
								onClick={() => {
									setTarget("job-explorer");
									setError("");
									resetSelection();
								}}
							>
								<FileText className="w-4 h-4" />
								Job Details Page
							</button>
							<button
								type="button"
								className={`btn btn-sm flex items-center gap-2 ${
									target === "job-comparison" ? "btn-primary" : "btn-secondary"
								}`}
								onClick={() => {
									setTarget("job-comparison");
									setError("");
									resetSelection();
								}}
							>
								<GitCompare className="w-4 h-4" />
								Jobs Comparison Page
							</button>
						</div>

						{/* Mode switching: Manual / Recently uploaded */}
						<div className="flex items-center gap-2 text-sm">
							<span className="text-gray-600">Mode:</span>
							<button
								type="button"
								className={`btn btn-sm ${
									mode === "manual" ? "btn-primary" : "btn-secondary"
								}`}
								onClick={() => {
									setMode("manual");
									setError("");
								}}
							>
								Enter Job ID
							</button>
							<button
								type="button"
								className={`btn btn-sm ${
									mode === "recent" ? "btn-primary" : "btn-secondary"
								}`}
								onClick={() => {
									setMode("recent");
									setError("");
								}}
							>
								Select from Table
							</button>
						</div>
					</div>

					{/* manual mode */}
					{mode === "manual" && (
						<div className="mt-4 space-y-4">
							{target === "job-explorer" && (
								<div className="flex flex-col gap-2">
									<label className="block text-sm font-medium text-gray-700">
										Enter Job ID
									</label>
									<input
										type="text"
										placeholder="e.g. 150844809.gadi-pbs"
										className="w-full rounded-md border border-gray-300 bg-gray-50 hover:border-gray-400 outline-none focus:ring focus:ring-indigo-200 text-sm"
										style={{ padding: "5px 10px" }}
										value={jobId}
										onChange={(e) => setJobId(e.target.value)}
										disabled={busy}
									/>
									<p className="text-xs text-gray-500 mt-1">
										This will print the job details view for the specified job
										ID.
									</p>
								</div>
							)}

							{target === "job-comparison" && (
								<div className="flex flex-col gap-2">
									<label className="block text-sm font-medium text-gray-700 mb-1">
										Job IDs to compare
									</label>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
										<input
											type="text"
											placeholder="Job A ID"
											className="w-full rounded-md border border-gray-300 bg-gray-50 hover:border-gray-400 outline-none focus:ring focus:ring-indigo-200 text-sm"
											style={{ padding: "5px 10px" }}
											value={jobIdA}
											onChange={(e) => setJobIdA(e.target.value)}
											disabled={busy}
										/>
										<input
											type="text"
											placeholder="Job B ID"
											className="w-full rounded-md border border-gray-300 bg-gray-50 hover:border-gray-400 outline-none focus:ring focus:ring-indigo-200 text-sm"
											style={{ padding: "5px 10px" }}
											value={jobIdB}
											onChange={(e) => setJobIdB(e.target.value)}
											disabled={busy}
										/>
									</div>
									<p className="text-xs text-gray-500 mt-1">
										URL format will be{" "}
										<code>
											http://localhost:5173/jobs/compare/&lt;JobA&gt;/&lt;JobB&gt;
										</code>{" "}
										with <code>?print=1</code> appended.
									</p>
								</div>
							)}
						</div>
					)}

					{/* Recent upload mode */}
					{mode === "recent" && (
						<div className="mt-4 space-y-3">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<div className="text-sm text-gray-700 flex items-center gap-2">
									<Info className="w-4 h-4 text-indigo-500" />
									<span>
										Select {target === "job-explorer" ? "one job" : "two jobs"}{" "}
										from <strong>Recent uploads</strong>{" "}
										{target === "job-comparison" && "for comparison"}.
									</span>
								</div>
								<button
									type="button"
									onClick={fetchRecent}
									disabled={listLoading || busy}
									className="btn btn-sm btn-secondary flex items-center gap-1"
								>
									<RefreshCw
										className={`w-4 h-4 ${listLoading ? "animate-spin" : ""}`}
									/>
									<span>{listLoading ? "Refreshing..." : "Refresh Table"}</span>
								</button>
							</div>

							<div className="w-full overflow-x-auto">
								<div className="min-w-[720px]">
									<table className="recent-uploads-table">
										<thead>
											<tr>
												<th>Select</th>
												<th>Job ID</th>
												<th>Name</th>
												<th>Project</th>
												<th>Resources</th>
												<th>Upload Time</th>
												<th>Waste</th>
											</tr>
										</thead>
										<tbody>
											{listLoading && rows.length === 0 && (
												<tr>
													<td colSpan={7}>
														<div className="loading-container">
															<div className="loading-content">
																<RefreshCw className="loading-icon" />
																<span className="loading-text">
																	Loading recent uploads...
																</span>
															</div>
														</div>
													</td>
												</tr>
											)}

											{!listLoading && rows.length === 0 && !listErr && (
												<tr>
													<td colSpan={7}>
														<div className="empty-state">
															<div className="empty-title">
																No recent uploads found.
															</div>
															<div className="empty-subtitle">
																Upload a job first, then it will
																appear here.
															</div>
														</div>
													</td>
												</tr>
											)}

											{!listLoading &&
												rows.length > 0 &&
												rows.map((row) => {
													const selected = isRowSelected(row.id);
													return (
														<tr
															key={row.id}
															className={
																selected ? "row-selected" : ""
															}
															onClick={() =>
																handleRecentRowClick(row.id)
															}
															style={{ cursor: "pointer" }}
														>
															<td>
																{target === "job-explorer" ? (
																	<input
																		type="radio"
																		name="export-selected-job"
																		checked={selected}
																		onChange={() =>
																			handleRecentRowClick(
																				row.id
																			)
																		}
																		onClick={(e) =>
																			e.stopPropagation()
																		}
																	/>
																) : (
																	<input
																		type="checkbox"
																		checked={selected}
																		onChange={() =>
																			handleRecentRowClick(
																				row.id
																			)
																		}
																		onClick={(e) =>
																			e.stopPropagation()
																		}
																	/>
																)}
															</td>
															<td>{row.id}</td>
															<td>{row.jobName}</td>
															<td>{row.project}</td>
															<td>{row.resources}</td>
															<td>
																{formatDateTime(row.uploadTime)}
															</td>
															<td>{row.waste_level}</td>
														</tr>
													);
												})}
										</tbody>
									</table>
								</div>
							</div>

							{listErr && (
								<div className="alert alert-danger">
									<AlertCircle className="w-5 h-5" />
									<div>
										<div className="font-semibold">
											Failed to load recent uploads
										</div>
										<div className="text-sm">{listErr}</div>
									</div>
								</div>
							)}
						</div>
					)}

					{/* Preview URL + Print button */}
					<div className="flex flex-wrap items-center gap-3" style={{ marginTop: "5px" }}>
						<button
							className="btn btn-primary flex items-center gap-2"
							onClick={handlePrint}
							disabled={busy}
						>
							<Printer className="w-4 h-4" />
							{busy ? "Preparing..." : "Preview & Print"}
						</button>
						<div className="flex-1 min-w-[220px] flex items-center gap-2">
							<input
								type="text"
								className="border rounded-md outline-none bg-gray-50 text-gray-600 flex-1 text-xs"
								style={{ padding: "2px 10px" }}
								readOnly
								value={
									previewUrl || "Preview URL will appear here once IDs are valid."
								}
							/>
							{previewUrl && (
								<a
									href={previewUrl}
									target="_blank"
									rel="noreferrer"
									className="link-text inline-flex items-center gap-1 text-xs"
								>
									<SquareArrowOutUpRight className="w-4 h-4" />
									Open
								</a>
							)}
						</div>
					</div>

					{/* Error / Tip */}
					{error ? (
						<div className="alert alert-danger mt-4" role="alert">
							<AlertCircle className="w-5 h-5" />
							<div>
								<div className="font-semibold">Cannot prepare print</div>
								<div className="text-sm">{error}</div>
							</div>
						</div>
					) : (
						<div className="alert alert-info mt-4">
							<Info className="w-5 h-5" />
							<div className="text-sm">
								<div className="font-semibold mb-0.5">How this works</div>
								<ul className="list-disc pl-5 space-y-1">
									<li>
										Choose a <strong>target view</strong> (Job Details or Jobs
										Comparison).
									</li>
									<li>
										Use <strong>Enter Job ID</strong> mode for manual input, or{" "}
										<strong>Select from Table</strong> mode to pick job from the
										latest jobs.
									</li>
									<li>
										When you click <strong>Preview & Print</strong>, the
										dashboard view will be opened in a hidden frame and your
										browser&apos;s print dialog will appear.
									</li>
								</ul>
							</div>
						</div>
					)}

					{!busy && previewUrl && !error && (
						<div className="mt-2 flex items-center gap-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-3 py-2 text-xs">
							<CheckCircle2 className="w-4 h-4" />
							<span>
								Preview URL is ready. You can also open it in a new tab and use{" "}
								<strong>Print → Save as PDF</strong>.
							</span>
						</div>
					)}
				</div>
			</div>

			{/* Hide the iframe for printing */}
			{printUrl && (
				<iframe
					key={iframeKey}
					ref={iframeRef}
					src={printUrl}
					onLoad={onIframeLoad}
					style={{
						width: "1280px",
						height: "2000px",
						opacity: 0,
						border: 0,
						position: "fixed",
						left: "-20000px",
						top: 0,
						pointerEvents: "none",
					}}
					aria-hidden="true"
					tabIndex={-1}
					title="print-frame"
				/>
			)}
		</div>
	);
};

export default ExportPage;
