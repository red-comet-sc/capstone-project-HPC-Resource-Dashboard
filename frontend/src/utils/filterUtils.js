/**
 * Extract unique filter options from jobs array
 * @param {Array} jobs - Array of job objects
 * @returns {Object} Filter options for dropdowns
 */
export const extractFilterOptions = (jobs) => {
	if (!jobs || jobs.length === 0) {
		return {
			wasteLevels: [],
			projects: [],
			queues: [],
			owners: [],
			scripts: [],
		};
	}

	// Extract unique values using Sets
	const wasteLevelSet = new Set();
	const projectSet = new Set();
	const queueSet = new Set();
	const ownerSet = new Set();
	const scriptSet = new Set();

	jobs.forEach((job) => {
		if (job.project) projectSet.add(job.project);
		if (job.job_script) scriptSet.add(job.job_script);
		if (job.queue) queueSet.add(job.queue);
		if (job.job_owner) ownerSet.add(job.job_owner);
		if (job.overall_waste_level) wasteLevelSet.add(job.overall_waste_level);
	});

	// Convert sets to sorted arrays with proper formatting
	const wasteLevels = Array.from(wasteLevelSet)
		.sort((a, b) => {
			// Sort: Low -> Medium -> High
			const order = { Low: 1, Medium: 2, High: 3 };
			return order[a] - order[b];
		})
		.map((level) => ({
			value: level,
			label: getWasteLevelLabel(level),
		}));

	const scripts = Array.from(scriptSet)
		.sort()
		.map((project) => ({
			value: project,
			label: project,
		}));

	const projects = Array.from(projectSet)
		.sort()
		.map((project) => ({
			value: project,
			label: project,
		}));

	const queues = Array.from(queueSet)
		.sort()
		.map((queue) => ({
			value: queue,
			label: queue,
		}));

	const owners = Array.from(ownerSet)
		.sort()
		.map((owner) => ({
			value: owner,
			label: extractUsername(owner), // Use your existing username extractor
		}));

	return {
		wasteLevels,
		scripts,
		projects,
		queues,
		owners,
	};
};

/**
 * Get label with emoji for waste level
 */
const getWasteLevelLabel = (level) => {
	const labels = {
		Low: "Low Waste",
		Medium: "Medium Waste",
		High: "High Waste",
	};
	return labels[level] || level;
};

/**
 * Extract username from email
 */
const extractUsername = (email) => {
	if (!email) return "";
	return email.split("@")[0];
};
