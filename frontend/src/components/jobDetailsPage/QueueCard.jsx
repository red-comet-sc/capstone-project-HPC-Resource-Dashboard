// QueueCard.jsx
import React from "react";
import { HardDriveDownload } from "lucide-react";

const QueueCard = ({ queue, queueTime }) => {
	return (
		<div
			className="card-shape other-metric-card text-sm 2xl:text-lg flex gap-4 items-center"
			style={{ padding: "20px 20px" }}
		>
			<div className="flex justify-center">
				<HardDriveDownload />
			</div>
			<div className="text-left flex flex-col gap-1">
				<div>
					Queue used:{" "}
					<span
						className="font-mono bg-gray-200/80 rounded-md text-sm hover:bg-indigo-200/50 transition-colors duration-300"
						style={{ padding: "2px 6px" }}
					>
						{queue}
					</span>
				</div>
				<hr className="text-gray-200" />
				<div>
					Queue time:{" "}
					<span style={{ marginLeft: "4px" }} className="font-semibold">
						{queueTime}
					</span>
				</div>
				<hr className="text-gray-200" />
			</div>
		</div>
	);
};

export default QueueCard;
