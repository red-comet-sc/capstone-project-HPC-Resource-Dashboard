import React, { useState, useEffect } from "react";
import {
	AlertCircle, // For error type
	AlertTriangle, // For warning type
	CheckCircle, // For success type
	Info, // For info type
	X,
} from "lucide-react";

const SuggestionCard = ({ data }) => {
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

	// set icon based on suggestion type
	const getIcon = (type) => {
		const iconSize = 24;
		const iconProps = { size: iconSize, className: "flex-shrink-0" };

		switch (type) {
			case "error":
				return <AlertCircle {...iconProps} />;
			case "warning":
				return <AlertTriangle {...iconProps} />;
			case "success":
				return <CheckCircle {...iconProps} />;
			case "info":
			default:
				return <Info {...iconProps} />;
		}
	};

	// each suggesion div
	const SuggestionDiv = ({ recommendation, index }) => {
		const theme = getDisplayType(recommendation.type);
		const icon = getIcon(recommendation.type);

		return (
			<div className={`${theme.container} px-6 py-4 flex flex-col gap-2`}>
				<div className="flex gap-3">
					<div className={`${theme.icon}`}>{icon}</div>
					<div className={`${theme.title} font-bold`}>{recommendation.title}</div>
				</div>
				<div className={`suggestion-text ${theme.description}`}>
					{recommendation.description}
				</div>
				<div className={`${theme.title} font-semibold`}>
					Action: {recommendation.action}
				</div>
			</div>
		);
	};

	if (!data) {
		return null;
	}

	// TODO: multiple recommendations??
	const recommendationsList = Array.isArray(data.recommendation)
		? data.recommendation
		: [data.recommendation];

	return (
		<div className="card gap-5 text-left">
			<div className="card-header">Optimization Suggestions</div>

			<div className="flex flex-col gap-4">
				{recommendationsList.map((recommendation, index) => (
					<SuggestionDiv key={index} recommendation={recommendation} index={index} />
				))}
			</div>
		</div>
	);
};

export default SuggestionCard;
