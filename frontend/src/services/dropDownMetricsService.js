const API_BASE_URL = "http://localhost:8000";

export const fetchJobMetadata = async (jobId) => {
	// console.log("trying to fetch metadata for jobid:", jobId);
	try {
		const response = await fetch(`${API_BASE_URL}/jobs/${jobId}/metadata`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			throw new Error(
				`Failed to fetch job metadata: ${response.status} ${response.statusText}`
			);
		}

		const data = await response.json();
		// console.log("Job metadata fetched successfully:", data);
		return data;
	} catch (error) {
		// console.error(`Error fetching metadata for job ${jobId}:`, error);
		throw error;
	}
};
