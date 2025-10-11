import React, { useState, useEffect } from "react";

const SuggestionCard = ({ jobId }) => {
	const [suggestionData, setSuggestionData] = useState(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	// fetch suggestions
	useEffect(() => {
		const fetchSuggestions = async () => {
			try {
				setLoading(true);
				const response = await fetch(
					`http://localhost:8000/jobs/${jobId}/optimization-suggestions`
				);

				if (!response.ok) {
					throw new Error(`Failed to fetch optimization suggestions`);
				}

				const data = await response.json();
				setSuggestionData(data);
			} catch (e) {
				setError(e.message);
			} finally {
				setLoading(false);
			}
		};

		if (jobId) {
			fetchSuggestions();
		}
	}, [jobId]);

	// set display theme
	// TODO: what r the types
	const getDisplayType = (type) => {
		switch (type) {
			case "error":
				return {
					container: "bg-red-50 border-red-500",
					title: "text-red-900",
					description: "text-red-700",
					icon: "text-red-500",
				};
			case "success":
				return {
					container: "bg-green-50 border-green-500",
					title: "text-green-900",
					description: "text-green-700",
					icon: "text-green-500",
				};
			case "warning":
				return {
					container: "bg-yellow-50 border-yellow-500",
					title: "text-yellow-900",
					description: "text-yellow-700",
					icon: "text-yellow-500",
				};
			case "info":
			default:
				return {
					container: "bg-blue-50 border-blue-500",
					title: "text-blue-900",
					description: "text-blue-700",
					icon: "text-blue-500",
				};
		}
	};

	// each suggesion div
	const suggestionDiv = ({ suggestion, index }) => {
		const theme = getDisplayType(suggestion.type);

		return (
			<div className="suggestion-card">
				<div className="suggestion-title">{suggestion.waste}</div>
				<div className="suggestion-text">{suggestion.description}</div>
				<div className="suggestion-action">Action: {suggestion.action}</div>
			</div>
		);
	};

	// error/loading handling
	if (loading) {
		return (
			<div className="card">
				<div className="flex items-center justify-center p-10">
					<div className="text-center">
						<p className="mt-4 text-gray-600">Loading optimization suggestions...</p>
					</div>
				</div>
			</div>
		);
	}
	if (error) {
		return (
			<div className="card">
				<div className="flex items-center justify-center p-10">
					<div className="text-center">
						<p className="text-red-600 font-semibold">Error: {error}</p>
					</div>
				</div>
			</div>
		);
	}

	if (!suggestionData) {
		return null;
	}

	return <div className="card"></div>;
};

export default SuggestionCard;
