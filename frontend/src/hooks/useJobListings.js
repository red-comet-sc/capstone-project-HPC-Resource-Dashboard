import { useState, useEffect, useCallback } from "react";
import { jobsApi } from "../api/jobListingsApi";
import { API_CONFIG } from "../config/apiConfig";

/**
 * Custom hook for fetching and managing jobs
 */
export const useJobs = (initialFilters = {}) => {
	const [jobs, setJobs] = useState([]);
	const [pagination, setPagination] = useState({
		currentPage: 1,
		totalPages: 1,
		totalItems: 0,
		itemsPerPage: API_CONFIG.DEFAULT_PAGE_SIZE,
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
			const data = await jobsApi.getJobs(filters.page, API_CONFIG.DEFAULT_PAGE_SIZE, filters);

			setJobs(data.jobs);
			setPagination(data.pagination);
		} catch (err) {
			setError(err.message);
			console.error("Error fetching jobs:", err);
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
