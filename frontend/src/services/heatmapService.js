const API_BASE_URL = "http://localhost:8000";

// limit (1-500)
export const fetchHeatmapRequestAllocated = async (limit = 50) => {
	try {
		const response = await fetch(`${API_BASE_URL}/heatmap/request-allocated?limit=${limit}`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			throw new Error(
				`Failed to fetch heatmap request-allocated: ${response.status} ${response.statusText}`
			);
		}

		const data = await response.json();
		// console.log("heatmap re/all fetched successfully:", data);
		return data;
	} catch (error) {
		// console.error(`Error fetching heatmap request allocated:`, error);
		throw error;
	}
};

export const fetchWasteTrend = async (limit = 50) => {
	try {
		const response = await fetch(
			`${API_BASE_URL}/heatmap/resource-waste-trend?limit=${limit}`,
			{
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			}
		);

		if (!response.ok) {
			throw new Error(
				`Failed to fetch waste trend: ${response.status} ${response.statusText}`
			);
		}

		const data = await response.json();
		// console.log("Waste trend data fetched successfully:", data);
		return data;
	} catch (error) {
		// console.error("Error fetching waste trend:", error);
		throw error;
	}
};

export const fetchWasteHeatmap = async (limit = 50) => {
	try {
		const response = await fetch(`${API_BASE_URL}/heatmap/waste-heatmap?limit=${limit}`, {
			method: "GET",
			headers: {
				"Content-Type": "application/json",
			},
		});

		if (!response.ok) {
			throw new Error(
				`Failed to fetch waste heatmap: ${response.status} ${response.statusText}`
			);
		}

		const data = await response.json();
		// console.log("Waste heatmap data fetched successfully:", data);
		return data;
	} catch (error) {
		// console.error("Error fetching waste heatmap:", error);
		throw error;
	}
};
