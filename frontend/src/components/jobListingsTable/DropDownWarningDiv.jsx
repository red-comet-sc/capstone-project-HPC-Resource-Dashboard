import React from "react";
import { AlertCircle, Info } from "lucide-react";

const DropDownWarningDiv = ({ errorCode = null }) => {
	const MAPPING = {
		404: {
			style: "text-red-800",
			icon: <AlertCircle />,
			msg: "Job Id Not Found",
			prompt: "This is a fake record ;)",
		},

		loading: {
			style: "text-amber-800",
			icon: <Info />,
			msg: "Loading Job Metrics...",
			prompt: "Just a second ~",
		},
	};

	const OTHER = {
		style: "text-red-800",
		icon: <AlertCircle />,
		msg: "Network Error",
		prompt: "Please refresh the page and try again :(",
	};

	// console.log("ErrorCode:", errorCode);
	const style = errorCode ? MAPPING[errorCode] : OTHER;
	// console.log("Style:", style);

	return (
		<div className={`flex w-full justify-center gap-10 items-center ${style.style}`}>
			{style.icon}
			<div className="flex flex-col text-left">
				<div className="text-sm font-semibold">{style.msg}</div>
				<div className="text-sm opacity-60">{style.prompt}</div>
			</div>
		</div>
	);
};

export default DropDownWarningDiv;
