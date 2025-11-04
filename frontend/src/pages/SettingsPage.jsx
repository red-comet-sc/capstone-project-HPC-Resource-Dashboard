// frontend/src/pages/SettingsPage.jsx
import React, { useMemo, useState, useEffect } from "react";
import apiClient from "../api/client";
import {
  Trash2,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Info,
  Settings as SettingsIcon,
  AlertTriangle,
  Lock,
  Unlock,
} from "lucide-react";

const SettingsPage = () => {
  const [jobId, setJobId] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [inputFocused, setInputFocused] = useState(false);

  const canDelete = useMemo(
    () => jobId.trim().length > 0 && confirm && !loading,
    [jobId, confirm, loading]
  );

  const resetFeedback = () => {
    setMsg(null);
    setErr(null);
  };

  useEffect(() => {
    if (msg || err) {
      const timer = setTimeout(() => resetFeedback(), 5000);
      return () => clearTimeout(timer);
    }
  }, [msg, err]);

  const handleDelete = async () => {
    resetFeedback();
    const id = jobId.trim();
    if (!id) {
      setErr("Please enter a Job ID.");
      return;
    }
    if (!confirm) {
      setErr("Please tick the confirmation checkbox.");
      return;
    }
    setLoading(true);
    try {
      await apiClient.jobs.deleteJob(id);
      setMsg(`Job ${id} has been deleted successfully.`);
      setJobId("");
      setConfirm(false);
    } catch (e) {
      const detail = e?.message || "Deletion failed.";
      setErr(`Failed to delete job: ${detail}`);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && canDelete) {
      e.preventDefault();
      handleDelete();
    }
  };

  const clearInput = () => {
    setJobId("");
    setConfirm(false);
    resetFeedback();
  };

  return (
    <div className="flex flex-col gap-8 overflow-auto pb-10">
      {/* Header —— 与 ExportPage 对齐 */}
      <div className="header-container">
        <h1 className="header-text flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-indigo-600" />
          Settings
        </h1>
        <div className="header-info">
          <p className="p-info">Manage your HPC job data and system preferences.</p>
          <p className="p-info">
            Configure cleanup and deletion options.
          </p>
        </div>
      </div>

      {/* 主卡片 —— 与 ExportPage 使用同样的卡片宽度与层级 */}
      <div className="card mt-2 max-w-3xl w-full mx-auto text-left">
        <h2 className="text-xl font-semibold text-gray-900 mb-1">Danger Zone</h2>
        <p className="text-gray-600 mb-4">
          Permanently delete a job from the database.{" "}
          <span className="font-medium text-red-600">This action cannot be undone.</span>
        </p>

        {/* 警示条（与 ExportPage 的 alert 风格保持一致） */}
        <div className="alert alert-danger mb-6">
          <ShieldAlert className="w-5 h-5" />
          <div>
            <div className="font-semibold">Irreversible Action</div>
            <div className="text-sm">
              Deleting a job removes all associated logs, metrics, and generated reports.
            </div>
          </div>
        </div>

        {/* 表单区：使用与 ExportPage 相同的 grid 对齐方式 */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Job ID 标签 */}
          <label className="md:col-span-3 text-gray-700 font-medium flex items-center gap-2">
            <Lock className={`w-4 h-4 ${inputFocused ? "text-indigo-600" : "text-gray-400"}`} />
            Job ID to Delete
          </label>

          {/* 输入框 */}
          <div className="md:col-span-9">
            <div className="relative">
              <input
                type="text"
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
                onKeyDown={onKeyDown}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                placeholder="e.g., 150844809.gadi-pbs"
                className={`w-full px-3 py-2 rounded-lg border outline-none transition-all
                ${inputFocused ? "border-indigo-500 ring-1 ring-indigo-200 bg-white" : "border-gray-300 bg-gray-50 hover:border-gray-400"}`}
                aria-label="Job ID"
                disabled={loading}
              />
              {jobId && (
                <button
                  type="button"
                  onClick={clearInput}
                  className="absolute inset-y-0 right-2 my-auto h-7 px-2 rounded-md text-xs text-gray-600 hover:bg-gray-200"
                  aria-label="Clear Job ID"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* 说明条 */}
          <div className="md:col-span-12">
            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg leading-snug">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-amber-800">
                <strong className="font-semibold">Warning:</strong> This will permanently remove all data associated with this job.
              </div>
            </div>
          </div>

          {/* 勾选确认 */}
          <div className="md:col-span-12">
            <label
              className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all
              ${confirm ? "bg-red-50 border-red-300" : "bg-white border-gray-200 hover:border-gray-300"}`}
            >
              <input
                type="checkbox"
                checked={confirm}
                onChange={(e) => setConfirm(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500 focus:ring-offset-2 focus:ring-2"
                disabled={loading}
              />
              <span className={`text-sm font-medium ${confirm ? "text-red-700" : "text-gray-700"}`}>
                {confirm ? (
                  <span className="flex items-center gap-2">
                    <Unlock className="w-4 h-4" />
                    Confirmed — Ready to delete
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    I understand this action is permanent
                  </span>
                )}
              </span>
            </label>
          </div>
        </div>

        {/* 操作按钮 —— 与 ExportPage 的主操作一致（左图标 + 文案） */}
        <div className="flex items-center gap-3 mt-6">
          <button
            onClick={handleDelete}
            disabled={!canDelete}
            className={`btn ${canDelete ? "btn-danger" : "bg-gray-300 text-gray-500 cursor-not-allowed opacity-60"} inline-flex items-center gap-2`}
            title="Permanently delete this job"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                Delete Job Permanently
              </>
            )}
          </button>
          <span className="text-gray-500 text-sm">
            This cannot be undone.
          </span>
        </div>

        {/* 反馈条 —— 与 ExportPage 信息/错误提示同层级 */}
        {(msg || err) && (
          <div className="mt-6">
            {msg && (
              <div className="alert alert-success">
                <CheckCircle2 className="w-5 h-5" />
                <div className="text-sm">{msg}</div>
              </div>
            )}
            {err && (
              <div className="alert alert-danger">
                <XCircle className="w-5 h-5" />
                <div className="text-sm">{err}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 帮助区 —— 与 ExportPage 的“Tip/Info”统一为信息卡片 */}
      <div className="card max-w-3xl w-full mx-auto text-left">
        <div className="alert alert-info">
          <Info className="w-5 h-5" />
          <div className="text-sm">
            <div className="font-semibold mb-0.5">Need help finding Job IDs?</div>
            <p>
              You can find Job IDs on the{" "}
              <a href="/" className="link-text font-medium">Home page</a> in the <strong>Recent Uploads</strong> table, or browse all jobs in the{" "}
              <a href="/job-explorer" className="link-text font-medium">Job Explorer</a>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
