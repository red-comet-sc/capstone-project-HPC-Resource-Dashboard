import React from "react";
import { calcGadiCost, getMetaStats } from "../../utils/jobDataTransformers";
import QueueCard from "./QueueCard";
import SUCard from "./SUCard";
import EnergyCard from "./EnergyCard";

const OtherMetricCards = ({ metaData }) => {
	const stats = getMetaStats(metaData);
	const suStats = calcGadiCost(stats);

	return (
		<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			<QueueCard queue={metaData.queue} queueTime={metaData.queue_time} />
			<SUCard metaData={metaData} />
			<EnergyCard metaData={metaData} />
		</div>
	);
};

export default OtherMetricCards;
