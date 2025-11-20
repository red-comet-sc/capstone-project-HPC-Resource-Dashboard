import { useState, useEffect } from "react";
import {
	uploadMultipleTimeSeriesFiles,
	fetchCpuTimeSeries,
	fetchGpuTimeSeries,
	transformTimeSeriesData,
	transformGPUTimeSeriesData,
	calculateTimeSeriesStats,
} from "../services/timeSeriesService";

export const useJobData = (jobId) => {
	const [jobData, setJobData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchAllData = async () => {
		setLoading(true);
		setError(null);

		try {
			if (!jobId) {
				throw new Error("No job ID provided");
			}

			// console.log("Fetching data for Job ID:", jobId);
			const [metaRes, suggestionRes] = await Promise.all([
				fetch(`http://localhost:8000/jobs/${jobId}/metadata`),
				fetch(`http://localhost:8000/jobs/${jobId}/optimization-suggestions`),
			]);

			if (!suggestionRes.ok || !metaRes.ok) {
				if (!metaRes.ok && metaRes.status === 404) {
					throw new Error(`Job ID "${jobId}" not found in the system`);
				}

				const failedEndpoint = !metaRes.ok ? "job metadata" : "optimization suggestions";

				const statusCode = !metaRes.ok ? metaRes.status : suggestionRes.status;

				throw new Error(`Failed to load ${failedEndpoint} (HTTP ${statusCode})`);
			}

			const [metaData, suggestionData] = await Promise.all([
				metaRes.json(),
				suggestionRes.json(),
			]);

			if (!metaData?.project_name) {
				throw new Error("Invalid job data: missing project information");
			}

			if (!metaData?.cpu_stats || !metaData?.mem_stats) {
				throw new Error("Invalid job data: missing resource statistics");
			}

			setJobData({ metaData, suggestionData });
			setError(null);
			// console.log("Job metadata and suggestions fetched successfully");
		} catch (e) {
			// console.error("Error fetching job metadata:", e);
			setError(e.message);
			setJobData(null);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchAllData();
	}, [jobId]);

	return { jobData, loading, error, refetch: fetchAllData };
};

/**
 * Custom hook for handling time-series file uploads
 * @param {string} jobId - The job ID to upload files for
 * @param {Function} onUploadComplete - Callback when upload completes successfully
 * @returns {Object} Upload state and functions
 */
export const useTimeSeriesUpload = (jobId, onUploadComplete) => {
	const [uploading, setUploading] = useState(false);
	const [progress, setProgress] = useState({ current: 0, total: 0 });
	const [uploadStatus, setUploadStatus] = useState(null); // 'success', 'error', or null
	const [results, setResults] = useState([]);

	const MAX_FILE_MB = Number.isFinite(Number(import.meta.env.VITE_MAX_UPLOAD_MB))
		? Number(import.meta.env.VITE_MAX_UPLOAD_MB)
		: 200;
	const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;

	/**
	 * Validate if file is allowed (.log or .txt)
	 */
	const isAllowedFile = (name) => {
		const lower = (name || "").toLowerCase();
		return lower.endsWith(".log") || lower.endsWith(".txt");
	};

	/**
	 * Validate files before upload
	 */
	const validateFiles = (files) => {
		const invalidFiles = files.filter((f) => !isAllowedFile(f.name));
		const oversizedFiles = files.filter(
			(f) => Number.isFinite(MAX_FILE_BYTES) && f.size > MAX_FILE_BYTES
		);

		if (invalidFiles.length > 0) {
			return {
				valid: false,
				error: `Invalid file type(s): ${invalidFiles
					.map((f) => f.name)
					.join(", ")}\nOnly .log and .txt files are allowed.`,
			};
		}

		if (oversizedFiles.length > 0) {
			return {
				valid: false,
				error: `File(s) too large: ${oversizedFiles
					.map((f) => f.name)
					.join(", ")}\nMaximum size is ${MAX_FILE_MB}MB.`,
			};
		}

		return { valid: true };
	};

	/**
	 * Upload files to the server
	 */
	const uploadFiles = async (files) => {
		if (!files || files.length === 0) return;

		// Validate files
		const validation = validateFiles(files);
		if (!validation.valid) {
			alert(validation.error);
			return;
		}

		// Start upload
		setUploading(true);
		setUploadStatus(null);
		setResults([]);
		setProgress({ current: 0, total: files.length });

		try {
			const result = await uploadMultipleTimeSeriesFiles(files, jobId, (current, total) => {
				setProgress({ current, total });
			});

			setResults(result.results);

			if (result.success) {
				setUploadStatus("success");
				if (onUploadComplete) {
					onUploadComplete();
				}

				// Reset status after 3 seconds
				setTimeout(() => {
					setUploadStatus(null);
					setResults([]);
				}, 3000);
			} else {
				setUploadStatus("error");
				const failedFiles = result.results
					.filter((r) => !r.success)
					.map((r) => r.fileName)
					.join(", ");
				alert(`Upload failed for: ${failedFiles}`);

				// Reset status after 3 seconds
				setTimeout(() => {
					setUploadStatus(null);
				}, 3000);
			}
		} catch (error) {
			setUploadStatus("error");
			alert(`Upload failed: ${error.message}`);

			// Reset status after 3 seconds
			setTimeout(() => {
				setUploadStatus(null);
			}, 3000);
		} finally {
			setUploading(false);
		}
	};

	/**
	 * Reset upload state
	 */
	const resetUpload = () => {
		setUploading(false);
		setProgress({ current: 0, total: 0 });
		setUploadStatus(null);
		setResults([]);
	};

	return {
		uploading,
		progress,
		uploadStatus,
		results,
		uploadFiles,
		resetUpload,
	};
};

/**
 * Custom hook for fetching and managing CPU timeseries data
 * @param {string} jobId - The job ID
 * @param {boolean} autoFetch - Whether to fetch data automatically on mount
 * @returns {Object} Timeseries data, loading state, and utility functions
 */
export const useCpuTimeSeries = (jobId, autoFetch = true) => {
	const [data, setData] = useState([]);
	const [chartData, setChartData] = useState([]);
	const [stats, setStats] = useState({ avg: 0, max: 0, min: 0, count: 0 });
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchData = async () => {
		if (!jobId) {
			setError("No job ID provided");
			return;
		}

		setLoading(true);
		setError(null);

		try {
			const rawData = await fetchCpuTimeSeries(jobId);
			setData(rawData);

			// Transform data for chart
			const transformed = transformTimeSeriesData(rawData);
			setChartData(transformed);
			// console.log("transformed data:", transformed);

			// Calculate statistics
			const statistics = calculateTimeSeriesStats(rawData);
			setStats(statistics);
			// console.log("stats data:", statistics);
		} catch (err) {
			setError(err.message || "Failed to fetch CPU timeseries data");
			setData([]);
			setChartData([]);
			setStats({ avg: 0, max: 0, min: 0, count: 0 });
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (autoFetch && jobId) {
			fetchData();
		}
	}, [jobId, autoFetch]);

	return {
		data,
		chartData,
		stats,
		loading,
		error,
		refetch: fetchData,
	};
};

export const useGpuTimeSeries = (jobId, autoFetch = true) => {
	const [data, setData] = useState([]);
	const [chartData, setChartData] = useState([]);
	const [stats, setStats] = useState({ avg: 0, max: 0, min: 0, count: 0 });
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchData = async () => {
		if (!jobId) {
			setError("No job ID provided");
			return;
		}

		setLoading(true);
		setError(null);

		try {
			const rawData = await fetchGpuTimeSeries(jobId);
			setData(rawData);
			// console.log("raw data:", rawData);

			// Transform data for chart
			const transformed = transformGPUTimeSeriesData(rawData);
			setChartData(transformed);
			// console.log("transformed gpu data:", transformed);

			// Calculate statistics
			// const statistics = calculateTimeSeriesStats(rawData);
			setStats(statistics);
			console.log("gpu stats data:", statistics);
		} catch (err) {
			setError(err.message || "Failed to fetch GPU timeseries data");
			setData([]);
			setChartData([]);
			setStats({ avg: 0, max: 0, min: 0, count: 0 });
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		if (autoFetch && jobId) {
			fetchData();
		}
	}, [jobId, autoFetch]);

	return {
		data,
		chartData,
		stats,
		loading,
		error,
		refetch: fetchData,
	};
};
