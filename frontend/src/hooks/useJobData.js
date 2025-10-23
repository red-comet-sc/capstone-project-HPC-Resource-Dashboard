import { useState, useEffect } from "react";

export const useJobData = (jobId) => {
	const [jobData, setJobData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchAllData = async () => {
		setLoading(true);
		setError(null);

		try {
			if (!jobId) {
				throw new Error("No job ID provided");
			}

			console.log("Fetching data for Job ID:", jobId);
			const [metaRes, metaUnitRes, suggestionRes] = await Promise.all([
				fetch(`http://localhost:8000/jobs/${jobId}/metadata?formatted=false`),
				fetch(`http://localhost:8000/jobs/${jobId}/metadata?formatted=true`),
				fetch(`http://localhost:8000/jobs/${jobId}/optimization-suggestions`),
			]);

			if (!suggestionRes.ok || !metaRes.ok || !metaUnitRes.ok) {
				if (!metaRes.ok && metaRes.status === 404) {
					throw new Error(`Job ID "${jobId}" not found in the system`);
				}

				const failedEndpoint = !metaRes.ok
					? "job metadata"
					: !metaUnitRes.ok
					? "formatted job metadata"
					: "optimization suggestions";

				const statusCode = !metaRes.ok
					? metaRes.status
					: !metaUnitRes.ok
					? metaUnitRes.status
					: suggestionRes.status;

				throw new Error(`Failed to load ${failedEndpoint} (HTTP ${statusCode})`);
			}

			const [metaData, metaUnitData, suggestionData] = await Promise.all([
				metaRes.json(),
				metaUnitRes.json(),
				suggestionRes.json(),
			]);

			if (!metaData?.project_name) {
				throw new Error("Invalid job data: missing project information");
			}

			if (!metaData?.cpu_stats || !metaData?.mem_stats) {
				throw new Error("Invalid job data: missing resource statistics");
			}

			setJobData({ metaData, metaUnitData, suggestionData });
			setError(null);
			console.log("✓ Job data loaded successfully");
		} catch (e) {
			console.error("Error fetching job data:", e);
			setError(e.message);
			setJobData(null);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchAllData();
	}, [jobId]);

	return { jobData, loading, error, refetch: fetchAllData };
};
