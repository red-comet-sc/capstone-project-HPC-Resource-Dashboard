import { useState, useEffect, useCallback } from "react";

import { fetchJobs as fetchJobsService } from "../services/jobsListingService";
import { fetchJobMetadata as fetchJobMetadataService } from "../services/dropDownMetricsService";

const DEFAULT_PAGE_SIZE = 10;

/**
 * Custom hook for fetching and managing jobs
 */
export const useJobs = (initialFilters = {}) => {
	const [jobs, setJobs] = useState([]);
	const [pagination, setPagination] = useState({
		currentPage: 1,
		totalPages: 1,
		totalItems: 0,
		itemsPerPage: DEFAULT_PAGE_SIZE,
		hasNext: false,
		hasPrevious: false,
	});
	const [filters, setFilters] = useState({
		page: 1,
		status: [],
		overall_waste_level: [],
		project: "",
		project_name: "",
		script: "",
		queue: "",
		job_owner: "",
		search: "",
		sort: "newest",
		...initialFilters,
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	// Fetch jobs
	const fetchJobs = useCallback(async () => {
		setIsLoading(true);
		setError(null);

		try {
			const data = await fetchJobsService(filters.page, DEFAULT_PAGE_SIZE, filters);

			setJobs(data.jobs || []);
			setPagination(data.pagination);
		} catch (err) {
			setError(err.message);
			// console.error("Error fetching jobs:", err);
		} finally {
			setIsLoading(false);
		}
	}, [filters]);

	// Auto-fetch when filters change
	useEffect(() => {
		fetchJobs();
	}, [fetchJobs]);

	// Update filters (resets to page 1)
	const updateFilters = (newFilters) => {
		setFilters((prev) => ({
			...prev,
			...newFilters,
			page: newFilters.page ?? 1, // Reset to page 1 unless explicitly set
		}));
	};

	// Go to specific page
	const goToPage = (page) => {
		setFilters((prev) => ({ ...prev, page }));
	};

	// Clear all filters
	const clearFilters = () => {
		setFilters({
			page: 1,
			status: [],
			overall_waste_level: [],
			project: "",
			project_name: "",
			script: "",
			queue: "",
			job_owner: "",
			search: "",
			sort: "newest",
		});
	};

	// Retry after error
	const retry = () => {
		fetchJobs();
	};

	return {
		jobs,
		pagination,
		filters,
		isLoading,
		error,
		updateFilters,
		goToPage,
		clearFilters,
		retry,
		refetch: fetchJobs,
	};
};

export const useJobMetadata = (jobId, enabled = true) => {
	const [metadata, setMetadata] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	// Fetch metadata
	const fetchMetadata = useCallback(async () => {
		if (!jobId) {
			setError("Job ID is required");
			return;
		}

		setIsLoading(true);
		setError(null);

		try {
			const data = await fetchJobMetadataService(jobId);
			setMetadata(data);
		} catch (err) {
			setError(err.message);
			// console.error(`Error fetching metadata for job ${jobId}:`, err);
			setMetadata(null);
		} finally {
			setIsLoading(false);
		}
	}, [jobId]);

	// Auto-fetch when jobId changes (if enabled)
	useEffect(() => {
		if (enabled && jobId) {
			fetchMetadata();
		}
	}, [jobId, enabled, fetchMetadata]);

	// Refetch function
	const refetch = useCallback(() => {
		fetchMetadata();
	}, [fetchMetadata]);

	return {
		metadata,
		isLoading,
		error,
		refetch,
	};
};
