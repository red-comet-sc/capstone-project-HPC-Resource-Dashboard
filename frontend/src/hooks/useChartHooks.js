import { useState, useCallback, useMemo } from "react";

// Hook for managing hover state
export const useHoverState = () => {
	const [hoveredPoint, setHoveredPoint] = useState(null);

	const handleHover = useCallback((point) => {
		setHoveredPoint(point);
	}, []);

	const handleLeave = useCallback(() => {
		setHoveredPoint(null);
	}, []);

	return { hoveredPoint, handleHover, handleLeave };
};

// Hook for managing selected jobs
export const useJobSelection = () => {
	const [selectedJobs, setSelectedJobs] = useState([]);

	const toggleJob = useCallback((jobId) => {
		setSelectedJobs((prev) => {
			if (prev.includes(jobId)) {
				return prev.filter((id) => id !== jobId);
			} else {
				return [...prev, jobId];
			}
		});
	}, []);

	const clearSelection = useCallback(() => {
		setSelectedJobs([]);
	}, []);

	return {
		selectedJobs,
		toggleJob,
		clearSelection,
		setSelectedJobs,
	};
};

// Hook for calculating aggregate statistics
export const useJobStatistics = (jobs) => {
	const stats = useMemo(() => {
		if (!jobs || jobs.length === 0) {
			return {
				maxValue: 0,
				avgEfficiency: "0.0",
				totalAllocated: "0.0",
				totalRequested: "0.0",
				wastedResources: "0.0",
			};
		}

		const maxValue = Math.max(...jobs.flatMap((d) => [d.allocated, d.requested])) * 1.1;

		const avgEfficiency = (
			(jobs.reduce((sum, d) => sum + d.allocated / d.requested, 0) / jobs.length) *
			100
		).toFixed(2);

		const totalAllocated = jobs.reduce((sum, d) => sum + d.allocated, 0).toFixed(2);

		const totalRequested = jobs.reduce((sum, d) => sum + d.requested, 0).toFixed(2);

		const wastedResources = jobs
			.reduce((sum, d) => sum + (d.requested - d.allocated), 0)
			.toFixed(1);

		return {
			maxValue,
			avgEfficiency,
			totalAllocated,
			totalRequested,
			wastedResources,
		};
	}, [jobs]);

	return stats;
};
