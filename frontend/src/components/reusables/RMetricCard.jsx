import React from "react";
import { parseSizeToBytes } from "../../utils/valueFormatter";
import { parseTimeToSeconds } from "../../utils/valueFormatter";

const RMetricCard = ({
	metric,
	usedRaw,
	usedFormatted,
	requestedRaw,
	requestedFormatted,
	threshold,
}) => {
	const usedPar = usedRaw / requestedRaw;

	const isLowUsage = usedPar < parseFloat(threshold);
	const usedColor = isLowUsage ? "text-red-600" : "text-black";

	return (
		<div className="card gap-1">
			<p className="text-xs text-gray-500 mb-1">{metric}</p>
			<p className="text-sm text-gray-600">Used / Requested</p>
			<p className="text-2xl font-bold flex flex-wrap items-center justify-center gap-x-1">
				<span className={usedColor}>{usedFormatted}</span>
				<span className="text-base text-gray-400">/ {requestedFormatted}</span>
			</p>
		</div>
	);
};

export default RMetricCard;
