import { useCallback, useEffect, useState } from "react";
import {
	fetchHeatmapRequestAllocated,
	fetchWasteTrend,
	fetchWasteHeatmap,
} from "../services/heatmapService";

export const useRvAData = (limit = 50, refreshInterval = null) => {
	const [data, setData] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchData = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const res = await fetchHeatmapRequestAllocated(limit);
			setData(res);
			setLoading(false);
		} catch (error) {
			setError(error.message);
		} finally {
			setLoading(false);
		}
	}, [limit]);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	useEffect(() => {
		if (!refreshInterval) return;

		const interval = setInterval(fetchData, refreshInterval);
		return () => clearInterval(interval);
	}, [fetchData, refreshInterval]);

	return {
		data,
		loading,
		error,
		refetch: fetchData,
	};
};

export const useWasteTrendData = (limit = 50, refreshInterval = null) => {
	const [data, setData] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchData = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const result = await fetchWasteTrend(limit);
			setData(result);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, [limit]);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	// Auto-refresh
	useEffect(() => {
		if (!refreshInterval) return;
		const interval = setInterval(fetchData, refreshInterval);
		return () => clearInterval(interval);
	}, [fetchData, refreshInterval]);

	return { data, loading, error, refetch: fetchData };
};

export const useWasteHeatmapData = (limit = 50, refreshInterval = null) => {
	const [data, setData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchData = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);
			const result = await fetchWasteHeatmap(limit);
			setData(result);
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	}, [limit]);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	// Auto-refresh
	useEffect(() => {
		if (!refreshInterval) return;
		const interval = setInterval(fetchData, refreshInterval);
		return () => clearInterval(interval);
	}, [fetchData, refreshInterval]);

	return { data, loading, error, refetch: fetchData };
};
