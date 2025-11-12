import React from "react";
import { COLOR_CLASS } from "../../utils/classScheme";
import { getEfficiencyColor } from "../../utils/classScheme";

const DropDownMetricCard = ({ icon, label, used, requested, efficiency }) => {
	const efficiencyBarWidth = Math.min(efficiency, 100) < 1 ? 1 : Math.min(efficiency, 100);
	// console.log(efficiency, efficiencyBarWidth);
	return (
		<div className="flex flex-col gap-1 text-sm 2xl:text-base">
			{/* header */}
			<div
				className={`flex gap-2 items-center bg-gray-300/30 rounded-md`}
				style={{ padding: "4px" }}
			>
				<div>{icon}</div>
				<span className="font-semibold">{label}</span>
			</div>
			{/* context */}
			<div style={{ padding: "0 5px" }}>
				<div className="text-wrap wrap-break-word">
					<b>{used}</b> / {requested}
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
		</div>
	);
};

export default DropDownMetricCard;
