import { mockJobs } from "../mocks/mockData";
import { API_CONFIG } from "../config/apiConfig";

// Simulate network delay
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// Simulate random errors (optional)
const shouldSimulateError = () => Math.random() < 0.02; // 2% error rate

// Filter helper
const applyFilters = (jobs, filters) => {
	let filtered = [...jobs];

	if (filters.status?.length > 0) {
		filtered = filtered.filter((job) => filters.status.includes(job.status));
	}

	if (filters.overall_waste_level?.length > 0) {
		filtered = filtered.filter((job) =>
			filters.overall_waste_level.includes(job.overall_waste_level)
		);
	}

	if (filters.project) {
		filtered = filtered.filter((job) => job.project === filters.project);
	}

	if (filters.queue) {
		filtered = filtered.filter((job) => job.queue === filters.queue);
	}

	if (filters.job_owner) {
		filtered = filtered.filter((job) =>
			job.job_owner.toLowerCase().includes(filters.job_owner.toLowerCase())
		);
	}

	if (filters.search) {
		const searchLower = filters.search.toLowerCase();
		filtered = filtered.filter(
			(job) =>
				job.jobId.toLowerCase().includes(searchLower) ||
				job.project_name.toLowerCase().includes(searchLower) ||
				job.job_script.toLowerCase().includes(searchLower)
		);
	}

	return filtered;
};

// Sort helper
const applySorting = (jobs, sort) => {
	const sorted = [...jobs];

	switch (sort) {
		case "newest":
			sorted.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
			break;
		case "oldest":
			sorted.sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
			break;
		case "waste_desc":
			const wasteOrder = { High: 3, Medium: 2, Low: 1 };
			sorted.sort(
				(a, b) => wasteOrder[b.overall_waste_level] - wasteOrder[a.overall_waste_level]
			);
			break;
		case "waste_asc":
			const wasteOrderAsc = { High: 3, Medium: 2, Low: 1 };
			sorted.sort(
				(a, b) =>
					wasteOrderAsc[a.overall_waste_level] - wasteOrderAsc[b.overall_waste_level]
			);
			break;
		case "project_az":
			sorted.sort((a, b) => a.project_name.localeCompare(b.project_name));
			break;
		case "project_za":
			sorted.sort((a, b) => b.project_name.localeCompare(a.project_name));
			break;
		default:
			sorted.sort((a, b) => new Date(b.start_time) - new Date(a.start_time));
	}

	return sorted;
};

// Paginate helper
const paginate = (jobs, page, limit) => {
	const startIndex = (page - 1) * limit;
	const endIndex = startIndex + limit;
	return jobs.slice(startIndex, endIndex);
};

// Mock API implementation
export const mockApi = {
	/**
	 * Fetch jobs with pagination and filters
	 * @param {number} page - Page number (1-indexed)
	 * @param {number} limit - Items per page
	 * @param {object} filters - Filter and sort options
	 * @returns {Promise<object>} Paginated response
	 */
	async getJobs(page = 1, limit = API_CONFIG.DEFAULT_PAGE_SIZE, filters = {}) {
		await delay();

		// Simulate error
		if (shouldSimulateError()) {
			throw new Error("Network error: Unable to fetch jobs");
		}

		// Apply filters
		let filteredJobs = applyFilters(mockJobs, filters);

		// Apply sorting
		if (filters.sort) {
			filteredJobs = applySorting(filteredJobs, filters.sort);
		}

		// Calculate pagination
		const totalItems = filteredJobs.length;
		const totalPages = Math.ceil(totalItems / limit);
		const paginatedJobs = paginate(filteredJobs, page, limit);

		return {
			jobs: paginatedJobs,
			pagination: {
				currentPage: page,
				totalPages: totalPages,
				totalItems: totalItems,
				itemsPerPage: limit,
				hasNext: page < totalPages,
				hasPrevious: page > 1,
			},
			appliedFilters: filters,
		};
	},

	/**
	 * Fetch single job by ID
	 * @param {string} jobId - Job ID
	 * @returns {Promise<object>} Job details
	 */
	async getJobById(jobId) {
		await delay(200);

		const job = mockJobs.find((j) => j.jobId === jobId);

		if (!job) {
			throw new Error(`Job ${jobId} not found`);
		}

		return job;
	},
};
