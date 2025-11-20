/**
 * Job Metrics Service
 * Handles fetching detailed metrics for individual jobs
 */

const API_BASE_URL = "http://localhost:8000";

export const fetchJobMetadata = async (jobId, formatted = false) => {
	// console.log("trying to fetch metadata for jobid:", jobId);
	try {
		const response = await fetch(
			`${API_BASE_URL}/jobs/${jobId}/metadata?formatted=${formatted}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			}
		);

		if (!response.ok) {
			throw new Error(
				`Failed to fetch job metadata: ${response.status} ${response.statusText}`
			);
		}

		const data = await response.json();
		// console.log("fetched successfully:", data);
		return data;
	} catch (error) {
		// console.error(`Error fetching metadata for job ${jobId}:`, error);
		throw error;
	}
};

/**
 * Transform API response to metrics format
 * Calculates percentages and formats data for display
 * @param {Object} metadata - Raw metadata from API
 * @returns {Object} Formatted metrics
 */
export const transformJobMetrics = (metadata) => {
	if (!metadata) return null;

	// Calculate usage percentages with safe division
	const cpuUsedPercentage =
		metadata.cpu_stats.allocated_cores > 0
			? (
					(metadata.cpu_stats.avg_active_cores / metadata.cpu_stats.allocated_cores) *
					100
			  ).toFixed(2)
			: "0.0";

	const memUsedPercentage =
		metadata.mem_stats.allocated_bytes > 0
			? ((metadata.mem_stats.used_bytes / metadata.mem_stats.allocated_bytes) * 100).toFixed(
					2
			  )
			: "0.0";

	const walltimeUsedPercentage =
		metadata.runtime_stats.allocated_seconds > 0
			? (
					(metadata.runtime_stats.used_seconds /
						metadata.runtime_stats.allocated_seconds) *
					100
			  ).toFixed(2)
			: "0.0";

	const storageUsedPercentage =
		metadata.fs_stats.allocated_bytes > 0
			? ((metadata.fs_stats.used_bytes / metadata.fs_stats.allocated_bytes) * 100).toFixed(2)
			: "0.0";

	return {
		cpu: {
			used: metadata.cpu_stats.avg_active_cores || 0,
			requested: metadata.cpu_stats.allocated_cores || 0,
			percentage: parseFloat(cpuUsedPercentage),
			unit: "cores",
		},
		memory: {
			used: metadata.mem_stats.used_bytes || 0,
			requested: metadata.mem_stats.allocated_bytes || 0,
			percentage: parseFloat(memUsedPercentage),
			unit: "bytes",
		},
		walltime: {
			used: metadata.runtime_stats.used_seconds || 0,
			requested: metadata.runtime_stats.allocated_seconds || 0,
			percentage: parseFloat(walltimeUsedPercentage),
			unit: "seconds",
		},
		storage: {
			used: metadata.fs_stats.used_bytes || 0,
			requested: metadata.fs_stats.allocated_bytes || 0,
			percentage: parseFloat(storageUsedPercentage),
			unit: "bytes",
		},
	};
};
