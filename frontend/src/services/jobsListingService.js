const API_BASE_URL = "http://localhost:8000";

/**
 * Build query string from filters object
 */
const buildQueryString = (params) => {
	const searchParams = new URLSearchParams();

	Object.keys(params).forEach((key) => {
		const value = params[key];

		// Skip empty values
		if (value === "" || value === null || value === undefined) {
			return;
		}

		// Handle arrays (status, overall_waste_level)
		if (Array.isArray(value)) {
			if (value.length > 0) {
				searchParams.append(key, value.join(","));
			}
		} else {
			searchParams.append(key, value);
		}
	});

	return searchParams.toString();
};

/**
 * Fetch paginated jobs with filters
 */
export const fetchJobs = async (page = 1, limit = 10, filters = {}) => {
	try {
		// Build query parameters
		const queryParams = {
			page,
			limit,
			...filters,
		};

		// Map frontend filter names to API parameter names if needed
		if (filters.overall_waste_level) {
			queryParams.level = filters.overall_waste_level;
			delete queryParams.overall_waste_level;
		}

		if (filters.job_owner) {
			queryParams.owner = filters.job_owner;
			delete queryParams.job_owner;
		}

		const queryString = buildQueryString(queryParams);
		const url = `${API_BASE_URL}/jobs${queryString ? `?${queryString}` : ""}`;

		const response = await fetch(url, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			throw new Error(`Failed to fetch jobs: ${response.status} ${response.statusText}`);
		}

		const data = await response.json();
		// console.log("Jobs fetched successfully:", data);
		return data;
	} catch (error) {
		// console.error("Error fetching jobs:", error);
		throw error;
	}
};

/**
 * Fetch single job by ID
 */
export const fetchJobById = async (jobId) => {
	try {
		const response = await fetch(`${API_BASE_URL}/jobs/${jobId}`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			throw new Error(
				`Failed to fetch job ${jobId}: ${response.status} ${response.statusText}`
			);
		}

		const data = await response.json();
		// console.log(`Job ${jobId} fetched successfully:`, data);
		return data;
	} catch (error) {
		// console.error(`Error fetching job ${jobId}:`, error);
		throw error;
	}
};

/**
 * Export jobs as CSV or PDF
 */
export const exportJobs = async (format = "csv", filters = {}) => {
	try {
		const queryParams = {
			format,
			...filters,
		};

		const queryString = buildQueryString(queryParams);
		const url = `${API_BASE_URL}/jobs/export${queryString ? `?${queryString}` : ""}`;

		const response = await fetch(url, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			throw new Error(`Failed to export jobs: ${response.status} ${response.statusText}`);
		}

		// Return blob for file download
		const blob = await response.blob();
		// console.log(`Jobs exported as ${format} successfully`);
		return blob;
	} catch (error) {
		// console.error("Error exporting jobs:", error);
		throw error;
	}
};
