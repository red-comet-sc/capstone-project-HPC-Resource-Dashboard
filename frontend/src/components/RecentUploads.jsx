import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, AlertCircle } from 'lucide-react';
import { jobsAPI } from '../api/client';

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
  const [err, setErr] = useState('');

  // ---------- utils ----------
  const fmtDateTime = (iso) => {
    if (!iso) return '-';
    try {
      const d = new Date(iso);
      const p = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    } catch {
      return String(iso);
    }
  };

  const statusCls = (s) => {
    const map = {
      Completed: 'bg-green-100 text-green-700 border-green-200',
      Finished: 'bg-green-100 text-green-700 border-green-200',
      Running: 'bg-blue-100 text-blue-700 border-blue-200',
      Queued: 'bg-gray-100 text-gray-700 border-gray-200',
      Held: 'bg-amber-100 text-amber-700 border-amber-200',
      Suspended: 'bg-orange-100 text-orange-700 border-orange-200',
      Waiting: 'bg-gray-100 text-gray-700 border-gray-200',
      Exiting: 'bg-purple-100 text-purple-700 border-purple-200',
      Moved: 'bg-slate-100 text-slate-700 border-slate-200',
    };
    return `inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium border ${map[s] || 'bg-gray-100 text-gray-700 border-gray-200'}`;
  };


  const normalize = async (item) => {
    const id = String(item.job_id ?? item.id ?? item.jobId ?? item.jobID ?? '');
    const info = item.info || {};

    const project = info.project ?? item.project ?? item.project_name ?? '-';
    const group = info.group ?? item.group ?? item.group_name ?? '-';

    // Resource string: prioritize the combination of three fields in info.resources
    let resources = '-';
    const res = info.resources || item.resources;
    if (res) {
      const parts = [];
      if (res.ncpus != null) parts.push(`${res.ncpus} CPUs`);
      if (res.mem_bytes) parts.push(`${res.mem_bytes}`); 
      if (res.walltime_seconds) parts.push(`${res.walltime_seconds}`); 
      if (parts.length) resources = parts.join(', ');
    }

    // Time column: use upload_time
    const uploadTime = info.upload_time
      ?? item.upload_time
      ?? item.completed_at
      ?? item.completion_time
      ?? item.finished_at
      ?? null;

    // Status: The backend has done code->description mapping
    const status =
      info.status ??
      item.status ??
      (typeof item.job_state === 'string'
        ? item.job_state
        : (item.job_state?.description)) ??
      'Finished';

    const overallLevel = info.overall_level ?? item.overall_level ?? null;

    return { id, project, group, resources, uploadTime, status, overallLevel };
  };

  const fetchRows = async () => {
    setErr('');
    setLoading(true);
    try {
      const data = await jobsAPI.listRecent(Math.min(Math.max(limit, 1), 10));
      const list = Array.isArray(data) ? data : (data?.items ?? []);
      const normalized = await Promise.all(list.map(normalize));
      setRows(normalized);
    } catch (e) {
      // Display the detail text of 500 more intuitively
      const msg = e?.message || 'Loading failed';
      setErr(msg);
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRows(); }, [limit]);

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
    <div className="bg-white rounded-2xl shadow-lg shadow-indigo-100/50 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Recent uploads</h3>
        <button
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-gray-200 hover:bg-gray-50 text-sm"
          onClick={fetchRows}
          disabled={loading}
          title="Refresh"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {err && (
        <div className="flex items-start gap-2 mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <AlertCircle size={18} />
          <div>
            <div>{err}</div>
            <div className="text-xs opacity-80">
              API_BASE_URL = {import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'}
            </div>
          </div>
        </div>
      )}

      {loading && rows.length === 0 ? (
        <div className="flex items-center justify-center py-16 text-gray-400">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-gray-400">暂无历史上传记录</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Job ID</th>
                <th className="text-left px-4 py-3 font-medium">Project</th>
                <th className="text-left px-4 py-3 font-medium">Group</th>
                <th className="text-left px-4 py-3 font-medium">Resources</th>
                <th className="text-left px-4 py-3 font-medium">Upload Time</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((r) => (
                <tr
                  key={r.id}
                  className="hover:bg-indigo-50 cursor-pointer transition-colors"
                  onClick={() => onRowClick(r.id)}
                  title={r.overallLevel ? `Overall waste: ${r.overallLevel}` : ''}
                >
                  <td className="px-4 py-3 font-medium text-gray-900">{r.id}</td>
                  <td className="px-4 py-3 text-gray-700">{r.project}</td>
                  <td className="px-4 py-3 text-gray-700">{r.group}</td>
                  <td className="px-4 py-3 text-gray-700">{r.resources}</td>
                  <td className="px-4 py-3 text-gray-700">{fmtDateTime(r.uploadTime)}</td>
                  <td className="px-4 py-3"><span className={statusCls(r.status)}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentUploads;
