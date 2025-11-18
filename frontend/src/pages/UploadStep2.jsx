// frontend/src/pages/UploadStep2.jsx
import React, { useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import FileDropzone from "../components/fileUpload/FileDropzone";
import { AlertCircle, Upload, X, CheckCircle2 } from "lucide-react";
import FileFormatSection2 from "../components/fileUpload/FileFormatSection2";
import { jobsAPI } from "../api/client";

const UploadStep2 = () => {
	const { jobId } = useParams();
	const navigate = useNavigate();

	const [files, setFiles] = useState([]);
	const [err, setErr] = useState("");
	const [uploading, setUploading] = useState(false);
	const [progress, setProgress] = useState({ done: 0, total: 0 });
	const [results, setResults] = useState([]);

	const inputRef = useRef(null);

	const MAX_FILE_MB = Number.isFinite(Number(import.meta.env.VITE_MAX_UPLOAD_MB))
		? Number(import.meta.env.VITE_MAX_UPLOAD_MB)
		: 200;
	const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

	const allowExts = useMemo(() => [".log", ".txt"], []);

	const isAllowedFile = (name) => {
		const lower = (name || "").toLowerCase();
		return lower.endsWith(".log") || lower.endsWith(".txt");
	};

	const onFilesSelect = (incoming) => {
		setErr("");
		const bad = [];
		const tooBig = [];
		const ok = [];

		Array.from(incoming).forEach((f) => {
			if (!isAllowedFile(f.name)) bad.push(f.name);
			else if (Number.isFinite(MAX_FILE_BYTES) && f.size > MAX_FILE_BYTES)
				tooBig.push(f.name);
			else ok.push(f);
		});

		const msgs = [];
		if (bad.length) msgs.push(`Rejected (type): ${bad.join(", ")}`);
		if (tooBig.length) msgs.push(`Rejected (size > ${MAX_FILE_MB}MB): ${tooBig.join(", ")}`);
		if (msgs.length) setErr(msgs.join(" | "));

		setFiles((prev) => {
			const merged = [...prev, ...ok];
			const map = new Map();
			merged.forEach((f) => map.set(`${f.name}-${f.size}`, f));
			return Array.from(map.values());
		});
	};

	const removeFile = (target) => {
		setFiles((prev) => prev.filter((f) => !(f.name === target.name && f.size === target.size)));
		setErr("");
	};

	const uploadOne = async (file) => {
		try {
			const data = await jobsAPI.uploadTimeseries(jobId, file);
			const message =
				typeof data === "string"
					? data
					: data?.message || data?.detail || "Upload succeeded.";

			return message;
		} catch (error) {
			const status = error?.status;
			let detail = error?.message || "Upload failed.";

			if (error?.data?.detail) {
				if (typeof error.data.detail === "string") {
					detail = error.data.detail;
				} else if (Array.isArray(error.data.detail)) {
					detail = error.data.detail
						.map((e) => e.msg || JSON.stringify(e))
						.join("; ");
				}
			} else if (error?.data?.message) {
				detail = error.data.message;
			}

			throw new Error(
				`Upload failed${status ? ` (${status})` : ""}. ${detail}`
			);
		}
	};


	const doUpload = async () => {
		setErr("");
		setResults([]);
		if (!files.length) {
			navigate(`/job-explorer/${encodeURIComponent(jobId)}`);
			return;
		}
		setUploading(true);
		setProgress({ done: 0, total: files.length });

		const local = [];
		for (let i = 0; i < files.length; i++) {
			const f = files[i];
			try {
				const msg = await uploadOne(f);
				local.push({ name: f.name, ok: true, message: msg });
			} catch (e) {
				local.push({ name: f.name, ok: false, message: e?.message || "Upload failed." });
			} finally {
				setProgress((p) => ({ ...p, done: p.done + 1 }));
			}
		}
		setResults(local);
		setUploading(false);

		if (local.every((r) => r.ok)) {
			navigate(`/job-explorer/${encodeURIComponent(jobId)}`);
		} else {
			const failed = local.filter((r) => !r.ok).map((r) => r.name);
			setErr(`Some files failed: ${failed.join(", ")}. Fix and retry the failed ones.`);
		}
	};

	const retryFailed = () => {
		const failed = new Set(results.filter((r) => !r.ok).map((r) => r.name));
		setFiles((prev) => prev.filter((f) => failed.has(f.name)));
		setResults([]);
		setErr("");
	};

	return (
		// header
		<div className="w-full flex flex-col items-center">
			<div className="header-container" style={{ marginBottom: "20px" }}>
				<h1 className="header-text">Welcome to PBSPulse - your HPC job analyzer</h1>
				<div className="header-info">
					<p className="p-info">Drop your job files here or check out your history.</p>
					<p className="p-info">Let's see how we can optimize those resources!</p>
				</div>
			</div>
			{/* upload 2 card */}
			<div className="card w-full flex flex-col items-center">
				<div className="flex flex-col gap-1" style={{ padding: "10px 0 20px 0" }}>
					<h2 className="text-left text-2xl font-semibold mb-2">
						Step 2 · Upload time-series log file Or Skip this step
					</h2>
					<span className="text-sm text-indigo-600/80 hover:text-indigo-600 transition-colors duration-300 ">
						For Job ID:{" "}
						<strong
							className="cursor-pointer hover:underline"
							onClick={() => navigate(`/job-explorer/${jobId}`)}
						>
							{jobId}
						</strong>
						.
					</span>
				</div>

				<div className="file-upload-section card gap-6 max-w-6xl">
					<div>
						<div className="file-upload-section-header">
							<div className="file-upload-section-title">
								<Upload size={18} className="text-indigo-600" />
								Log files
							</div>
							<div className="flex flex-col gap-1">
								<div className="file-upload-section-subtitle">
									Drag & drop files here or click to select.
								</div>
								<div className="file-upload-section-subtitle">
									Only <code>.log</code> files are accepted.
								</div>
							</div>
						</div>

						<FileDropzone
							accept=".log"
							multiple
							maxFileSize={MAX_FILE_BYTES}
							onFilesSelect={onFilesSelect}
							inputRef={inputRef}
							onDragEnter={(e) => e.preventDefault()}
							onDragLeave={(e) => e.preventDefault()}
							onDragOver={(e) => e.preventDefault()}
							onDrop={(e) => e.preventDefault()}
						/>

						{err && (
							<div className="file-upload-error mt-4 flex items-center gap-2">
								<AlertCircle size={16} />
								<span style={{ whiteSpace: "pre-wrap" }}>{err}</span>
							</div>
						)}

						{!!files.length && (
							<ul className="file-upload-file-list mt-4">
								{files.map((f) => (
									<li
										key={`${f.name}-${f.size}`}
										className="file-upload-file-item flex items-center justify-between"
									>
										<div className="file-upload-file-info">
											<p className="file-upload-file-name">{f.name}</p>
											<p className="file-upload-file-size">
												{(f.size / 1024).toFixed(1)} KB
											</p>
										</div>
										<button
											type="button"
											className="btn btn-ghost"
											onClick={() => removeFile(f)}
											title="Remove file"
											disabled={uploading}
										>
											<X size={16} />
										</button>
									</li>
								))}
							</ul>
						)}

						{uploading && (
							<div className="file-upload-progress mt-6">
								<div className="file-upload-progress-content">
									<p className="mb-3 text-gray-700">
										Uploading {progress.done}/{progress.total} …
									</p>
									<div className="file-upload-progress-bar">
										<div
											className="file-upload-progress-bar-fill"
											style={{
												width:
													progress.total > 0
														? `${Math.round(
																(progress.done / progress.total) *
																	100
														  )}%`
														: "0%",
											}}
										/>
									</div>
								</div>
							</div>
						)}

						{!uploading && results.length > 0 && (
							<div className="mt-6">
								<h4 className="text-left font-semibold mb-2">Upload results</h4>
								<ul className="flex flex-col gap-2">
									{results.map((r, idx) => (
										<li
											key={`${r.name}-${idx}`}
											className={`flex items-center justify-between rounded-md border p-3 ${
												r.ok
													? "border-emerald-200 bg-emerald-50"
													: "border-red-200 bg-red-50"
											}`}
										>
											<div className="text-left">
												<div className="font-medium">{r.name}</div>
												<div className="text-sm opacity-80 break-all">
													{r.message}
												</div>
											</div>
											{r.ok ? (
												<CheckCircle2 className="text-emerald-600" />
											) : (
												<AlertCircle className="text-red-600" />
											)}
										</li>
									))}
								</ul>

								{results.some((r) => !r.ok) && (
									<div className="mt-4 flex gap-2">
										<button className="btn btn-secondary" onClick={retryFailed}>
											Retry failed
										</button>
									</div>
								)}
							</div>
						)}

						<div className="file-upload-actions" style={{ marginTop: "20px" }}>
							<button
								className="btn btn-secondary"
								onClick={() => navigate(-1)}
								disabled={uploading}
							>
								Back
							</button>
							<button
								className="btn btn-primary"
								onClick={doUpload}
								disabled={uploading}
							>
								{uploading
									? "Uploading..."
									: files.length
									? "Parse Log"
									: "Skip & View"}
							</button>
						</div>
					</div>
					<FileFormatSection2 />
				</div>
			</div>
		</div>
	);
};

export default UploadStep2;
