import React from "react";
import { COLOR_CLASS } from "../../utils/classScheme";
import { getEfficiencyColor } from "../../utils/classScheme";

const DropDownMetricCard = ({ icon, label, used, requested, unit, efficiency, color }) => {
	const efficiencyBarWidth = Math.min(efficiency, 100) < 1 ? 1 : Math.min(efficiency, 100);
	console.log(efficiency, efficiencyBarWidth);
	return (
		<div className="flex flex-col gap-1 text-sm 2xl:text-base">
			{/* <div className={`${COLOR_CLASS[color]} flex gap-2 items-center`}> */}
			<div className={`flex gap-2 items-center bg-gray-300/30 rounded-lg`}>
				<div>{icon}</div>
				<span className="font-semibold">{label}</span>
			</div>
			<div className="text-wrap wrap-break-word">
				<b>{used}</b> / {requested} {unit}
			</div>

			<div className="text-xs 2xl:text-sm flex flex-col gap-1">
				<div className="">
					<div
						className="h-2"
						style={{
							width: `${efficiency}%`,
							backgroundColor: getEfficiencyColor(efficiency),
						}}
					/>
				</div>
				<div className="efficiency-text">{efficiency}% Efficiency</div>
			</div>
		</div>
	);
};

export default DropDownMetricCard;
