import { API_CONFIG } from "../config/apiConfig";

// HTTP client helper
const httpClient = async (endpoint, options = {}) => {
	const url = `${API_CONFIG.BASE_URL}${endpoint}`;

	const config = {
		headers: {
			"Content-Type": "application/json",
			...options.headers,
		},
		...options,
	};

	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

	try {
		const response = await fetch(url, {
			...config,
			signal: controller.signal,
		});

		clearTimeout(timeoutId);

		if (!response.ok) {
			const errorData = await response.json().catch(() => ({}));
			throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
		}

		return await response.json();
	} catch (error) {
		if (error.name === "AbortError") {
			throw new Error("Request timeout");
		}
		throw error;
	}
};

// Build query string
const buildQueryString = (params) => {
	const queryParams = new URLSearchParams();

	Object.entries(params).forEach(([key, value]) => {
		if (value !== undefined && value !== null && value !== "") {
			if (Array.isArray(value) && value.length > 0) {
				queryParams.append(key, value.join(","));
			} else if (!Array.isArray(value)) {
				queryParams.append(key, value);
			}
		}
	});

	return queryParams.toString();
};

// Real API implementation
export const realApi = {
	/**
	 * Fetch jobs with pagination and filters
	 * @param {number} page - Page number (1-indexed)
	 * @param {number} limit - Items per page
	 * @param {object} filters - Filter and sort options
	 * @returns {Promise<object>} Paginated response
	 */
	async getJobs(page = 1, limit = API_CONFIG.DEFAULT_PAGE_SIZE, filters = {}) {
		const queryParams = {
			page,
			limit,
			sort: filters.sort,
			status: filters.status,
			overall_waste_level: filters.overall_waste_level,
			project: filters.project,
			queue: filters.queue,
			job_owner: filters.job_owner,
			search: filters.search,
		};

		const queryString = buildQueryString(queryParams);
		const endpoint = `${API_CONFIG.ENDPOINTS.JOBS}?${queryString}`;

		return await httpClient(endpoint);
	},

	/**
	 * Fetch single job by ID
	 * @param {string} jobId - Job ID
	 * @returns {Promise<object>} Job details
	 */
	async getJobById(jobId) {
		const endpoint = API_CONFIG.ENDPOINTS.JOB_BY_ID(jobId);
		return await httpClient(endpoint);
	},
};
