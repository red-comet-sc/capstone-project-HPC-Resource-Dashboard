import React from "react";
import { formatTimestamp } from "../../utils/jobDataTransformers";
import CopyButton from "../reusables/RCopyButton";

const JobInfoSection = ({ metaData }) => {
	return (
		<div className="text-left">
			<p className="p-info">
				<span className="inline-flex items-center gap-1 group">
					<b>Job ID</b>: #{metaData.job_id || "N/A"}
					<CopyButton
						text={metaData.job_id || "N/A"}
						label=""
						className="copy-icon"
						iconOnly
						size={12}
						showFireworks={true} // Enable fireworks! 🎉
					/>
				</span>
				{" / "}
				<span className="inline-flex items-center gap-1 group">
					<b>Job Script</b>: {metaData.job_script || "N/A"}
					<CopyButton
						text={metaData.job_script || "N/A"}
						label=""
						className="copy-icon"
						iconOnly
						size={12}
						showFireworks={true}
					/>
				</span>
			</p>

			<p className="p-info">
				<span className="inline-flex items-center gap-1 group">
					<b>Project</b>: {metaData.project || "N/A"}
					<CopyButton
						text={metaData.project || "N/A"}
						label=""
						className="copy-icon"
						iconOnly
						size={12}
						showFireworks={true}
					/>
				</span>
				{" / "}
				<span className="inline-flex items-center gap-1 group">
					<b>Group</b>: {metaData.group || "N/A"}
					<CopyButton
						text={metaData.group || "N/A"}
						label=""
						className="copy-icon"
						iconOnly
						size={12}
						showFireworks={true}
					/>
				</span>
				{" / "}
				<span className="inline-flex items-center gap-1 group">
					<b>User</b>: {metaData.job_owner || "N/A"}
					<CopyButton
						text={metaData.job_owner || "N/A"}
						label=""
						className="copy-icon"
						iconOnly
						size={12}
						showFireworks={true}
					/>
				</span>
			</p>

			<p className="p-info inline-flex items-center gap-1 group">
				<span>
					<b>Start Time</b>: {formatTimestamp(metaData.start_time)}
				</span>
				{" / "}
				<span>
					<b>Upload Time</b>: {formatTimestamp(metaData.upload_time)}
				</span>
			</p>
		</div>
	);
};

export default JobInfoSection;
