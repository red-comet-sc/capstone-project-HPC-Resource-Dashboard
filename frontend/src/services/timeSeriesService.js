// frontend/src/services/timeSeriesService.js

const API_BASE = "http://localhost:8000";

/**
 * Upload a time-series log file for a specific job
 * @param {File} file - The log file to upload (.log or .txt)
 * @param {string} jobId - The job ID to associate with the file
 * @returns {Promise<{success: boolean, message: string, data?: any}>}
 */
export const uploadTimeSeriesFile = async (file, jobId) => {
	try {
		const formData = new FormData();
		formData.append("file", file);
		formData.append("job_id", jobId);

		const response = await fetch(`${API_BASE}/jobs/upload-timeseries`, {
			method: "POST",
			body: formData,
		});

		const text = await response.text();
		let responseData;

		try {
			responseData = JSON.parse(text);
		} catch {
			responseData = text;
		}

		if (!response.ok) {
			throw new Error(
				typeof responseData === "string"
					? responseData
					: responseData.message || `Upload failed with status ${response.status}`
			);
		}

		return {
			success: true,
			message:
				typeof responseData === "string"
					? responseData
					: responseData.message || "Upload successful",
			data: responseData,
		};
	} catch (error) {
		return {
			success: false,
			message: error.message || "Upload failed",
			error: error,
		};
	}
};

/**
 * Upload multiple time-series log files for a specific job
 * @param {File[]} files - Array of log files to upload
 * @param {string} jobId - The job ID to associate with the files
 * @param {Function} onProgress - Optional callback for progress updates (current, total)
 * @returns {Promise<{success: boolean, results: Array, failedCount: number}>}
 */
export const uploadMultipleTimeSeriesFiles = async (files, jobId, onProgress = null) => {
	const results = [];
	let failedCount = 0;

	for (let i = 0; i < files.length; i++) {
		const file = files[i];

		// Call progress callback if provided
		if (onProgress) {
			onProgress(i, files.length);
		}

		const result = await uploadTimeSeriesFile(file, jobId);

		if (!result.success) {
			failedCount++;
		}

		results.push({
			fileName: file.name,
			...result,
		});
	}

	// Final progress update
	if (onProgress) {
		onProgress(files.length, files.length);
	}

	return {
		success: failedCount === 0,
		results,
		failedCount,
		totalCount: files.length,
	};
};

export const fetchLogData = async (jobId) => {
	if (!jobId) {
		// console.error("fetchJobCpuUsage requires a jobId.");
		return null;
	}

	// Use a template literal (backticks) to easily construct the URL with the path parameter.
	const url = `${API_BASE}/jobs/${jobId}/cpu-timeseries`;

	try {
		const response = await fetch(url);

		// Check if the response status is OK (200-299)
		if (!response.ok) {
			// Log the HTTP error and status code
			// console.error(`HTTP error! Status: ${response.status} for URL: ${url}`);
			// Optionally, you can throw a custom error to be caught by the caller
			throw new Error(`Failed to fetch CPU data. Status: ${response.status}`);
		}

		// Parse the JSON body
		const data = await response.json();
		return data;
	} catch (error) {
		// Handle network errors (e.g., DNS failure, connection refusal) or the error thrown above
		// console.error("Error fetching job CPU usage data:", error);
		return null;
	}
};

export const fetchCpuTimeSeries = async (jobId) => {
	try {
		const response = await fetch(`${API_BASE}/jobs/${jobId}/cpu-timeseries`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`Failed to fetch CPU timeseries: ${response.status} - ${errorText}`);
		}

		const data = await response.json();

		// Validate data structure
		if (!Array.isArray(data)) {
			throw new Error("Invalid data format: expected an array");
		}

		// console.log("Fetched cpu time-series data successfully!");
		// console.log("cpu timeseries data:", data);
		return data;
	} catch (error) {
		// console.error("Error fetching CPU timeseries:", error);
		throw error;
	}
};

export const fetchGpuTimeSeries = async (jobId) => {
	try {
		const response = await fetch(`${API_BASE}/jobs/${jobId}/gpu-timeseries`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			const errorText = await response.text();
			throw new Error(`Failed to fetch GPU timeseries: ${response.status} - ${errorText}`);
		}

		const data = await response.json();

		// Validate data structure
		if (!Array.isArray(data)) {
			throw new Error("Invalid data format: expected an array");
		}

		// console.log("Fetched gpu time-series data successfully!");
		// console.log("cpu timeseries data:", data);
		return data;
	} catch (error) {
		// console.error("Error fetching GPU timeseries:", error);
		throw error;
	}
};

/**
 * Transform raw timeseries data for chart display
 * @param {Array} rawData - Raw timeseries data from API
 * @returns {Array} Transformed data for charting
 */
export const transformTimeSeriesData = (rawData) => {
	if (!Array.isArray(rawData) || rawData.length === 0) {
		return [];
	}

	return rawData.map((point) => ({
		timestamp: new Date(point.observed_at).getTime(),
		time: new Date(point.observed_at).toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		}),
		cpuUsage: point.cpu_pct_sum || 0,
		formattedTime: new Date(point.observed_at).toLocaleString("en-US", {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		}),
	}));
};

export const transformGPUTimeSeriesData = (rawData) => {
	if (!Array.isArray(rawData) || rawData.length === 0) {
		return [];
	}

	return rawData.map((point) => ({
		timestamp: new Date(point.observed_at).getTime(),
		time: new Date(point.observed_at).toLocaleTimeString("en-US", {
			hour: "2-digit",
			minute: "2-digit",
			second: "2-digit",
		}),
		gpu_usage: point.gpu_utilization || 0,
		formattedTime: new Date(point.observed_at).toLocaleString("en-US", {
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		}),
	}));
};

/**
 * Calculate statistics from timeseries data
 * @param {Array} data - Timeseries data
 * @returns {Object} Statistics (avg, max, min)
 */
export const calculateTimeSeriesStats = (data) => {
	if (!Array.isArray(data) || data.length === 0) {
		return { avg: 0, max: 0, min: 0, count: 0 };
	}

	const values = data.map((point) => point.gpu_utilization || point.cpu_pct_sum || 0);
	const sum = values.reduce((acc, val) => acc + val, 0);
	const avg = sum / values.length;
	const max = Math.max(...values);
	const min = Math.min(...values);

	return {
		avg: parseFloat(avg.toFixed(2)),
		max: parseFloat(max.toFixed(2)),
		min: parseFloat(min.toFixed(2)),
		count: values.length,
	};
};
