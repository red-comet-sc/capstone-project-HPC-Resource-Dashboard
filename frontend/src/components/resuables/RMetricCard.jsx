import React from "react";
import { parseSizeToBytes } from "../../utils/valueFormatter";
import { parseTimeToSeconds } from "../../utils/valueFormatter";

const RMetricCard = ({ metric, used, requested, threshold, isTime = false, isSize = false }) => {
	let usedPar = 0;
	if (isTime) {
		usedPar = (parseTimeToSeconds(used) / parseTimeToSeconds(requested)) * 100;
	} else if (isSize) {
		usedPar = (parseSizeToBytes(used) / parseSizeToBytes(requested)) * 100;
	} else {
		usedPar = parseFloat(used) / parseFloat(requested);
	}
	// console(parseFloat(used));

	const isLowUsage = usedPar < parseFloat(threshold);
	const usedColor = isLowUsage ? "text-red-600" : "text-black";

	return (
		<div className="card gap-1">
			<p className="text-xs text-gray-500 mb-1">{metric}</p>
			<p className="text-sm text-gray-600">Used / Requested</p>
			<p className="text-2xl font-bold flex flex-wrap items-center justify-center gap-x-1">
				<span className={usedColor}>{used}</span>
				<span className="text-base text-gray-400">/ {requested}</span>
			</p>
		</div>
	);
};

export default RMetricCard;
