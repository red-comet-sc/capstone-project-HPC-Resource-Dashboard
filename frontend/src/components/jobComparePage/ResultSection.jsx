import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	ArrowLeft,
	Loader2,
	AlertTriangle,
	TrendingUp,
	Clock,
	Cpu,
	HardDrive,
	Database,
	Zap, // For GPU icon
} from "lucide-react";
import { getWasteLevelClass, get3LevelColor } from "../../utils/classScheme";
import { formatDateTime } from "../../utils/tableDataFormatters";

// --- Real Data Fetching Function ---

/**
 * Fetches job metadata from the API.
 * @param {string} jobId - The ID of the job to fetch.
 * @returns {Promise<Object>} - A promise that resolves to the job metadata.
 * @throws {Error} - Throws an error if the network request fails or API returns an error.
 */
const fetchJobMetadata = async (jobId) => {
	const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
	const url = `${API_BASE_URL}/jobs/${jobId}/metadata`;

	const response = await fetch(url);

	if (!response.ok) {
		let errorMsg = `Failed to fetch data: ${response.status} ${response.statusText}`;
		try {
			const errorData = await response.json();
			errorMsg = errorData.detail || errorMsg;
		} catch (e) {
			// Ignore if parsing fails
		}
		throw new Error(errorMsg);
	}

	return response.json();
};

const fetchJobOverallWaste = async (jobId) => {
	// Use environment variable for flexibility
	const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
	const url = `${API_BASE_URL}/jobs/${jobId}/resource-waste-analysis`;

	try {
		const response = await fetch(url, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
			// Optional: Add timeout (requires AbortController)
			signal: AbortSignal.timeout(10000), // 10 second timeout
		});

		if (!response.ok) {
			let errorMsg = `Failed to fetch overall waste data: ${response.status} ${response.statusText}`;
			try {
				const errorData = await response.json();
				errorMsg = errorData.detail || errorMsg;
			} catch (e) {
				// Ignore JSON parsing errors
			}
			throw new Error(errorMsg);
		}

		// console.log("Fetch job overall waste successfully");
		return response.json();
	} catch (error) {
		// Handle network errors
		if (error.name === "TimeoutError") {
			throw new Error("Request timed out. Please try again.");
		}
		if (error.name === "TypeError") {
			throw new Error("Network error. Please check your connection.");
		}
		// Re-throw other errors
		throw error;
	}
};

/**
 * A single row in the comparison table with improved styling
 */
const ComparisonRow = ({ label, value1, value2, unit = "", icon: Icon, color = true }) => {
	// FIX: Handle null/undefined values before comparison
	const val1 = value1 ?? 0;
	const val2 = value2 ?? 0;

	// FIX: Convert to numbers for proper comparison
	const numVal1 = typeof val1 === "string" ? parseFloat(val1) || 0 : val1;
	const numVal2 = typeof val2 === "string" ? parseFloat(val2) || 0 : val2;

	const isDifferent = numVal1 !== numVal2;
	const value1Higher = numVal1 > numVal2;
	const value2Higher = numVal1 < numVal2;

	return (
		<div
			className="grid grid-cols-3 gap-6 hover:bg-[var(--table-row-hover-bg)] transition-colors duration-200 border-b border-gray-100 last:border-0 rounded-lg"
			style={{ padding: "5px 10px", margin: "0 15px" }}
		>
			{/* Label Column */}
			<div className="flex items-center gap-3">
				{Icon && <Icon size={18} className="text-gray-400" />}
				<span className="text-sm font-medium text-gray-700">{label}</span>
			</div>

			{/* Value 1 Column */}
			<div className="flex items-center justify-center">
				<span
					className={`text-base font-semibold transition-colors ${
						color
							? !isDifferent
								? "text-gray-700"
								: value1Higher
								? "text-emerald-700"
								: "text-red-700"
							: "text-[var(--app-fg)]"
					}`}
				>
					{value1 != null ? (
						<>
							{value1}
							{unit && (
								<span
									className="text-sm font-semibold"
									style={{ marginLeft: "3px" }}
								>
									{unit}
								</span>
							)}
						</>
					) : (
						<span className="text-[var(--muted-fg)] font-normal">N/A</span>
					)}
				</span>
			</div>

			{/* Value 2 Column */}
			<div className="flex items-center justify-center">
				<span
					className={`text-base font-semibold transition-colors ${
						color
							? !isDifferent
								? "text-gray-700"
								: value2Higher
								? "text-emerald-700"
								: "text-red-700"
							: "text-[var(--app-fg)]"
					}`}
				>
					{value2 != null ? (
						<>
							{value2}
							{unit && (
								<span
									className="text-sm font-semibold"
									style={{ marginLeft: "3px" }}
								>
									{unit}
								</span>
							)}
						</>
					) : (
						<span className="text-[var(--muted-fg)] font-normal">N/A</span>
					)}
				</span>
			</div>
		</div>
	);
};

/**
 * A section header for grouping comparisons
 */
const ComparisonSection = ({ title, icon: Icon }) => (
	<div style={{ padding: "15px 20px 0px 20px", margin: "5px" }}>
		<div className="flex items-center gap-3 border-b-2 border-gray-200">
			{Icon && <Icon size={22} className="text-gray-600" />}
			<h3 className="text-xl font-bold text-gray-900">{title}</h3>
		</div>
	</div>
);

/**
 * Job Info Card Component for the header
 */
const JobInfoCard = ({ job, waste, position }) => {
	const navigate = useNavigate();

	const wasteLevel = waste?.overall_waste_level || "Unknown";
	const cpuWaste = waste?.cpu_waste_pct ?? 0;
	const memoryWaste = waste?.memory_waste_pct ?? 0;
	const walltimeWaste = waste?.walltime_waste_pct ?? 0;

	return (
		<div className="card hover:shadow-lg transition-shadow duration-300 gap-2">
			<div className="flex items-start justify-between">
				<span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
					Job {position}
				</span>
				<span
					className={`rounded-full text-xs font-semibold ${getWasteLevelClass(
						wasteLevel
					)}`}
				>
					{wasteLevel}
				</span>
			</div>
			<h3 className="text-lg font-bold text-gray-900 truncate">{job.project_name}</h3>
			<p
				className="text-xs font-mono text-gray-500 bg-gray-100 rounded inline-block cursor-pointer hover:bg-gray-200 transition-colors "
				onClick={() => navigate(`/job-explorer/${job.job_id}`)}
				title="Click to view detailed analysis about this job"
				style={{ padding: "5px 10px" }}
			>
				#{job.job_id}
			</p>
			<div
				className="border-t border-gray-200 flex items-center justify-between text-xs text-gray-600"
				style={{ paddingTop: "10px" }}
			>
				<span>CPU Waste Percentage</span>
				<span className={`font-semibold ${get3LevelColor(100 - cpuWaste)}`}>
					{cpuWaste.toFixed(1)}%
				</span>
			</div>
			<div
				className="border-t border-gray-200 flex items-center justify-between text-xs text-gray-600"
				style={{ paddingTop: "10px" }}
			>
				<span>Memory Waste Percentage</span>
				<span className={`font-semibold ${get3LevelColor(100 - memoryWaste)}`}>
					{memoryWaste.toFixed(1)}%
				</span>
			</div>
			<div
				className="border-t border-gray-200 flex items-center justify-between text-xs text-gray-600"
				style={{ paddingTop: "10px" }}
			>
				<span>Walltime Waste Percentage</span>
				<span className={`font-semibold ${get3LevelColor(100 - walltimeWaste)}`}>
					{walltimeWaste.toFixed(1)}%
				</span>
			</div>
		</div>
	);
};

/**
 * Main Comparison Page Component
 */
const ResultSection = () => {
	const { jobId1, jobId2 } = useParams();
	const navigate = useNavigate();
	const [jobData, setJobData] = useState({
		job1: null,
		job2: null,
		job1Waste: null,
		job2Waste: null,
	});
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	const loadData = useCallback(async () => {
		if (!jobId1 || !jobId2) {
			setError("Missing job IDs.");
			setIsLoading(false);
			return;
		}
		setIsLoading(true);
		setError(null);
		try {
			const [data1, data2, data3, data4] = await Promise.all([
				fetchJobMetadata(jobId1),
				fetchJobMetadata(jobId2),
				fetchJobOverallWaste(jobId1),
				fetchJobOverallWaste(jobId2),
			]);
			setJobData({ job1: data1, job2: data2, job1Waste: data3, job2Waste: data4 });
		} catch (err) {
			// console.error("Failed to fetch job data:", err);
			setError(err.message || "Failed to fetch job data");
		} finally {
			setIsLoading(false);
		}
	}, [jobId1, jobId2]);

	useEffect(() => {
		loadData();
	}, [loadData]);

	// Loading State
	if (isLoading) {
		return (
			<div className="flex h-screen w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
				<div className="flex flex-col items-center">
					<Loader2 size={56} className="animate-spin text-blue-600 mb-4" />
					<span className="text-lg font-medium text-gray-700">Loading Job Data...</span>
					<span className="text-sm text-gray-500 mt-2">
						Please wait while we fetch the comparison
					</span>
				</div>
			</div>
		);
	}

	// Error State
	if (error) {
		return (
			<div className="flex h-screen w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
				<div className="flex flex-col items-center rounded-2xl bg-white p-12 shadow-2xl max-w-md">
					<div className="rounded-full bg-red-100 p-4 mb-4">
						<AlertTriangle size={48} className="text-red-500" />
					</div>
					<h2 className="text-2xl font-bold text-gray-900 mb-2">Comparison Failed</h2>
					<p className="text-center text-gray-600 mb-6">{error}</p>
					<div className="flex gap-3">
						<button
							onClick={() => navigate(-1)}
							className="rounded-lg bg-gray-100 px-6 py-2.5 font-medium text-gray-700 hover:bg-gray-200 transition-colors duration-150"
						>
							Go Back
						</button>
						<button
							onClick={loadData}
							className="rounded-lg bg-blue-600 px-6 py-2.5 font-medium text-white hover:bg-blue-700 transition-colors duration-150 shadow-sm"
						>
							Retry
						</button>
					</div>
				</div>
			</div>
		);
	}

	const { job1, job2, job1Waste, job2Waste } = jobData;

	// FIX: Check for both job data AND waste data before rendering
	if (!job1 || !job2 || !job1Waste || !job2Waste) {
		return (
			<div className="flex h-screen items-center justify-center">
				<p className="text-gray-600">Job data could not be loaded.</p>
			</div>
		);
	}

	// Check if either job has GPU stats (to determine if we should show GPU section)
	const hasGpuStats =
		(job1.gpu_stats && job1.gpu_stats.ngpus > 0) ||
		(job2.gpu_stats && job2.gpu_stats.ngpus > 0) ||
		job1.gpu_mem_stats ||
		job2.gpu_mem_stats;

	return (
		<div className="w-full flex flex-col gap-4 max-w-7xl justify-center items-center">
			{/* Job Info Cards */}
			<div className="w-full grid grid-cols-1 md:grid-cols-2 gap-10">
				<JobInfoCard job={job1} waste={job1Waste} position="1" />
				<JobInfoCard job={job2} waste={job2Waste} position="2" />
			</div>

			{/* Comparison Container */}
			<div className="w-full card overflow-hidden">
				{/* Overview Section */}
				<ComparisonSection title="Info" />
				<ComparisonRow
					label="Job Owner"
					value1={job1.job_owner}
					value2={job2.job_owner}
					color={false}
				/>
				<ComparisonRow
					label="Job Script"
					value1={job1.job_script}
					value2={job2.job_script}
					color={false}
				/>
				<ComparisonRow
					label="Project / Group"
					value1={`${job1.project} / ${job1.group}`}
					value2={`${job2.project} / ${job2.group}`}
					color={false}
				/>
				<ComparisonRow
					label="Queue"
					value1={job1.queue}
					value2={job2.queue}
					color={false}
				/>
				<ComparisonRow
					label="Job Executed Time"
					value1={formatDateTime(job1.start_time)}
					value2={formatDateTime(job2.start_time)}
					color={false}
				/>

				{/* Runtime & Cost Section */}
				<ComparisonSection title="Runtime & Cost" />
				<ComparisonRow
					label="Actual Runtime"
					value1={job1.runtime_stats?.used_formatted}
					value2={job2.runtime_stats?.used_formatted}
					color={false}
				/>
				<ComparisonRow
					label="Requested Runtime"
					value1={job1.runtime_stats?.allocated_formatted}
					value2={job2.runtime_stats?.allocated_formatted}
					color={false}
				/>
				<ComparisonRow
					label="Runtime Efficiency"
					value1={job1.runtime_stats?.pct}
					value2={job2.runtime_stats?.pct}
					unit="%"
				/>
				<ComparisonRow
					label="Service Unit (SU)"
					value1={job1.service_unit?.toFixed(2)}
					value2={job2.service_unit?.toFixed(2)}
				/>
				<ComparisonRow
					label="Energy Cost"
					value1={job1.energy_cost?.toFixed(4)}
					value2={job2.energy_cost?.toFixed(4)}
					unit="kWh"
				/>

				{/* CPU Stats Section */}
				<ComparisonSection title="CPU Statistics" />
				<ComparisonRow
					label="Average Active Cores"
					value1={job1.cpu_stats?.avg_active_cores}
					value2={job2.cpu_stats?.avg_active_cores}
					color={false}
				/>
				<ComparisonRow
					label="Allocated Cores"
					value1={job1.cpu_stats?.allocated_cores}
					value2={job2.cpu_stats?.allocated_cores}
					color={false}
				/>
				<ComparisonRow
					label="CPU Utilization"
					value1={job1.cpu_stats?.pct}
					value2={job2.cpu_stats?.pct}
					unit="%"
				/>

				{/* GPU Stats Section - Only show if at least one job has GPU */}
				{hasGpuStats && (
					<>
						<ComparisonSection title="GPU Statistics" />
						<ComparisonRow
							label="Number of GPUs"
							value1={job1.gpu_stats?.ngpus}
							value2={job2.gpu_stats?.ngpus}
							color={false}
						/>
						<ComparisonRow
							label="GPU Utilization"
							value1={job1.gpu_stats?.pct}
							value2={job2.gpu_stats?.pct}
							unit="%"
						/>
						<ComparisonRow
							label="GPU Memory Used"
							value1={job1.gpu_mem_stats?.used_formatted}
							value2={job2.gpu_mem_stats?.used_formatted}
							color={false}
						/>
						<ComparisonRow
							label="GPU Memory Allocated"
							value1={job1.gpu_mem_stats?.allocated_formatted}
							value2={job2.gpu_mem_stats?.allocated_formatted}
							color={false}
						/>
						<ComparisonRow
							label="GPU Memory Utilization"
							value1={job1.gpu_mem_stats?.pct}
							value2={job2.gpu_mem_stats?.pct}
							unit="%"
						/>
					</>
				)}

				{/* Memory Stats Section */}
				<ComparisonSection title="Memory Statistics" />
				<ComparisonRow
					label="Used Memory"
					value1={job1.mem_stats?.used_formatted}
					value2={job2.mem_stats?.used_formatted}
					color={false}
				/>
				<ComparisonRow
					label="Allocated Memory"
					value1={job1.mem_stats?.allocated_formatted}
					value2={job2.mem_stats?.allocated_formatted}
					color={false}
				/>
				<ComparisonRow
					label="Memory Utilization"
					value1={job1.mem_stats?.pct}
					value2={job2.mem_stats?.pct}
					unit="%"
				/>

				{/* Filesystem Stats Section */}
				<ComparisonSection title="Storage Statistics" />
				<ComparisonRow
					label="Used Storage"
					value1={job1.fs_stats?.used_formatted}
					value2={job2.fs_stats?.used_formatted}
					color={false}
				/>
				<ComparisonRow
					label="Allocated Storage"
					value1={job1.fs_stats?.allocated_formatted}
					value2={job2.fs_stats?.allocated_formatted}
					color={false}
				/>
				<ComparisonRow
					label="Storage Utilization"
					value1={job1.fs_stats?.pct}
					value2={job2.fs_stats?.pct}
					unit="%"
				/>
			</div>

			{/* Footer Info */}
			<div className="mt-8 text-center text-sm text-gray-500">
				<p>The more efficient metric is highlighted in green.</p>
			</div>
		</div>
	);
};

export default ResultSection;
