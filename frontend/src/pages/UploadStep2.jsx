// frontend/src/pages/UploadStep2.jsx
import React, { useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import FileDropzone from "../components/fileUpload/FileDropzone";
import { AlertCircle, Upload, X, CheckCircle2 } from "lucide-react";

const UploadStep2 = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [files, setFiles] = useState([]);
  const [err, setErr] = useState("");
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [results, setResults] = useState([]);

  const inputRef = useRef(null);

  const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").trim();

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
      else if (Number.isFinite(MAX_FILE_BYTES) && f.size > MAX_FILE_BYTES) tooBig.push(f.name);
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
    const form = new FormData();
    form.append("file", file);
    form.append("job_id", jobId);

    const res = await fetch(`${API_BASE}/jobs/upload-timeseries`, { method: "POST", body: form });
    const text = await res.text();
    let message = text;
    try {
      const json = JSON.parse(text);
      message = typeof json === "string" ? json : JSON.stringify(json);
    } catch {}
    if (!res.ok) throw new Error(`Upload failed (${res.status}). ${message || "No server message."}`);
    return message || "ok";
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
    <div className="container">
      <div className="card">
        <h2 className="text-left text-2xl font-semibold mb-2">Step 2: Upload time-series or other output logs</h2>
        <p className="text-left text-gray-600">
          Job <strong>{jobId}</strong>. Allowed types: <code>.log</code>/<code>.txt</code>. You can also skip this step and view the dashboard first.
        </p>

        <div className="file-upload-section mt-4">
          <div className="file-upload-section-header">
            <div className="file-upload-section-title">
              <Upload size={18} />
              Output files
            </div>
            <div className="file-upload-section-subtitle">
              Drag & drop files here or click to select. Only <code>.log</code> and <code>.txt</code> files are accepted.
            </div>
          </div>

          {/* ✅ 关键：传入 maxFileSize（字节，数值） */}
          <FileDropzone
            accept=".log,.txt"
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
                <li key={`${f.name}-${f.size}`} className="file-upload-file-item flex items-center justify-between">
                  <div className="file-upload-file-info">
                    <p className="file-upload-file-name">{f.name}</p>
                    <p className="file-upload-file-size">{(f.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button type="button" className="btn btn-ghost" onClick={() => removeFile(f)} title="Remove file" disabled={uploading}>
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
                      width: progress.total > 0 ? `${Math.round((progress.done / progress.total) * 100)}%` : "0%",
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
                      r.ok ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"
                    }`}
                  >
                    <div className="text-left">
                      <div className="font-medium">{r.name}</div>
                      <div className="text-sm opacity-80 break-all">{r.message}</div>
                    </div>
                    {r.ok ? <CheckCircle2 className="text-emerald-600" /> : <AlertCircle className="text-red-600" />}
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

          <div className="file-upload-actions mt-6">
            <button className="btn btn-secondary" onClick={() => navigate(-1)} disabled={uploading}>
              Back
            </button>
            <button className="btn btn-primary" onClick={doUpload} disabled={uploading}>
              {uploading ? "Uploading..." : (files.length ? "Done" : "Skip & View")}
            </button>
          </div>
        </div>

        <div className="text-sm text-gray-500 mt-6">
          Allowed: {allowExts.map((e, i) => <code key={i} className="mr-2">{e}</code>)}
          <div className="mt-2">API_BASE_URL = {API_BASE}</div>
          <div className="mt-1">Max file size = {MAX_FILE_MB} MB</div>
        </div>
      </div>
    </div>
  );
};

export default UploadStep2;
