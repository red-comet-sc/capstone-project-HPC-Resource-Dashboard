import { API_CONFIG } from "../config/apiConfig";
import { mockApi } from "./mockApi";
import { realApi } from "./realApi";

// Choose implementation based on config
const apiImplementation = API_CONFIG.USE_MOCK ? mockApi : realApi;

/**
 * Unified Jobs API
 * Automatically uses mock or real API based on configuration
 */
export const jobsApi = {
	/**
	 * Fetch jobs with pagination and filters
	 * @param {number} page - Page number (1-indexed)
	 * @param {number} limit - Items per page
	 * @param {object} filters - Filter and sort options
	 * @param {string[]} filters.status - Filter by status
	 * @param {string[]} filters.overall_waste_level - Filter by waste level
	 * @param {string} filters.project - Filter by project
	 * @param {string} filters.queue - Filter by queue
	 * @param {string} filters.job_owner - Filter by owner
	 * @param {string} filters.search - Search term
	 * @param {string} filters.sort - Sort option
	 * @returns {Promise<object>} Response with jobs and pagination
	 */
	getJobs: (page, limit, filters) => {
		return apiImplementation.getJobs(page, limit, filters);
	},

	/**
	 * Fetch single job by ID
	 * @param {string} jobId - Job ID
	 * @returns {Promise<object>} Job details
	 */
	getJobById: (jobId) => {
		return apiImplementation.getJobById(jobId);
	},
};

// Log which API is being used
if (process.env.NODE_ENV === "development") {
	console.log(`🔌 API Mode: ${API_CONFIG.USE_MOCK ? "MOCK" : "REAL"}`);
	if (!API_CONFIG.USE_MOCK) {
		console.log(`📡 API URL: ${API_CONFIG.BASE_URL}`);
	}
}

export default jobsApi;
