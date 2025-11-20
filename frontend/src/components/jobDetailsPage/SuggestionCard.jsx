import React, { useState, useEffect } from "react";
import { AlertCircle, AlertTriangle, CheckCircle, Info } from "lucide-react";

const SuggestionCard = ({ suggestionData }) => {
	// console.log("in suggestion card, suggestion data:", suggestionData);
	// set display theme
	const getDisplayType = (level) => {
		switch (level) {
			case "High":
				return {
					container: "bg-red-50",
					title: "text-red-900",
					description: "text-red-700",
					icon: "text-red-500",
				};
			case "Low":
				return {
					container: "bg-green-50",
					title: "text-green-900",
					description: "text-green-700",
					icon: "text-green-500",
				};
			case "Medium":
				return {
					container: "bg-yellow-50",
					title: "text-yellow-900",
					description: "text-yellow-700",
					icon: "text-yellow-500",
				};
			default:
				return {
					container: "bg-blue-50 ",
					title: "text-blue-900",
					description: "text-blue-700",
					icon: "text-blue-500",
				};
		}
	};

	// set icon based on suggestion type
	const getIcon = (level) => {
		const iconSize = 24;
		const iconProps = { size: iconSize, className: "flex-shrink-0" };

		switch (level) {
			case "High":
				return <AlertCircle {...iconProps} />;
			case "Medium":
				return <AlertTriangle {...iconProps} />;
			case "Low":
				return <CheckCircle {...iconProps} />;
			default:
				return <Info {...iconProps} />;
		}
	};

	// each suggesion div
	const SuggestionDiv = ({ data, index }) => {
		const theme = getDisplayType(data.level);
		const icon = getIcon(data.level);

		return (
			<div
				className={`${theme.container} rounded-lg flex flex-col gap-2`}
				style={{ padding: "1rem" }}
			>
				<div className="flex gap-3">
					<div className={`${theme.icon}`}>{icon}</div>
					<div className={`${theme.title} font-bold`}>
						<b>{data.resource}</b>: {data.suggestion.title}
					</div>
				</div>
				<div className={`suggestion-text ${theme.description}`}>
					{data.suggestion.description}
				</div>
				<div className={`${theme.title} font-semibold`}>
					<b>Action</b>: {data.suggestion.action}
				</div>
			</div>
		);
	};

	if (!suggestionData) {
		// console.log("No suggestion data!");
		return null;
	}

	// handle data
	const overall_level = suggestionData.overall_level;

	const suggestionList = Array.isArray(suggestionData.details)
		? suggestionData.details
		: [suggestionData.details];
	// console.log("list:", suggestionList);

	return (
		<div className="card gap-6 text-left">
			<div className="text-2xl font-bold">Optimization Suggestions</div>

			<div className="flex flex-col gap-6">
				{suggestionList.map((data, index) => (
					<SuggestionDiv key={index} data={data} index={index} />
				))}
			</div>
		</div>
	);
};

export default SuggestionCard;
