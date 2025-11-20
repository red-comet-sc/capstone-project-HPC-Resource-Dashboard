import { useState, useEffect } from "react";
import { fetchJobMetadata, transformJobMetrics } from "@/services/jobMetricsService";

/**
 * Custom hook to fetch and manage job metrics
 * @param {string|number} jobId - Job ID to fetch metrics for
 * @param {boolean} shouldFetch - Whether to fetch (only when row is expanded)
 * @returns {Object} { metrics, isLoading, error, refetch }
 */
export const useJobMetrics = (jobId, shouldFetch = false) => {
	const [metrics, setMetrics] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchMetrics = async () => {
		if (!jobId) return;

		setIsLoading(true);

		try {
			const metadata = await fetchJobMetadata(jobId);
			const transformedMetrics = transformJobMetrics(metadata);
			setMetrics(transformedMetrics);
		} catch (err) {
			setError(err.message || "Failed to load job metrics");
			// console.error("Error fetching job metrics:", err);
		} finally {
			setIsLoading(false);
		}
	};

	// Fetch when shouldFetch becomes true (row expanded)
	useEffect(() => {
		if (shouldFetch && !metrics) {
			fetchMetrics();
		}
	}, [shouldFetch, jobId]);

	// Refetch function for manual refresh
	const refetch = () => {
		setMetrics(null); // Clear cache
		fetchMetrics();
	};

	return {
		metrics,
		isLoading,
		error,
		refetch,
	};
};
