// Centralized API configuration
export const API_CONFIG = {
	// Toggle mock mode
	USE_MOCK: true,

	// API Base URL
	BASE_URL: "http://localhost:8000",

	// API Endpoints
	ENDPOINTS: {
		JOBS: "/api/jobs",
		JOB_BY_ID: (id) => `/api/jobs/${id}`,
		PROJECTS: "/api/projects",
		QUEUES: "/api/queues",
		OWNERS: "/api/owners",
	},

	// Default request settings
	TIMEOUT: 10000, // 10 seconds
	DEFAULT_PAGE_SIZE: 10,
	MAX_PAGE_SIZE: 15,
};

export default API_CONFIG;
