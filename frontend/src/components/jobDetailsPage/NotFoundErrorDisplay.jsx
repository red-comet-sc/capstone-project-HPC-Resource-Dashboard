import React from "react";
import RErrorDiv from "../reusables/RErrorDiv";
import RCopyButton from "../reusables/RCopyButton";
import { Link } from "react-router-dom";
import { Rows3 } from "lucide-react";

const NotFoundErrorDisplay = ({ jobId, refetch }) => {
	return (
		<RErrorDiv
			title="Job Not Found"
			message={`Sorry, we couldn't find the job with ID ${jobId}.`}
			variant="warning"
		>
			<div className="flex flex-col gap-2">
				<p className="text-base">What would you like to do?</p>
				<ul
					className="flex flex-col gap-1 text-base list-disc list-inside"
					style={{ paddingLeft: "20px" }}
				>
					<li>
						<a
							href="/job-explorer"
							className="link-text inline-flex items-center gap-2 transition-all"
						>
							<Rows3 size={14} />
							View all jobs
						</a>
					</li>
					<li>
						<RCopyButton
							text={jobId}
							label={`Copy job ID (${jobId})`}
							className="link-text"
						/>
					</li>
				</ul>
				<div>
					<Link
						to="/"
						className="border-2 inline-block slow-hover hover:bg-indigo-200"
						style={{ padding: "8px 12px", color: "black" }}
					>
						Go to the home page <b>&rarr;</b>
					</Link>
				</div>
			</div>
		</RErrorDiv>
	);
};

export default NotFoundErrorDisplay;
