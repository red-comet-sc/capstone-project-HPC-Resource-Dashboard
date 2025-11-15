import React from "react";
import { CheckCircle } from "lucide-react";

const FileFormatSection2 = () => {
	return (
		<div className="file-upload-help">
			<h4 className="file-upload-help-title">File Format Requirements:</h4>
			<ul className="file-upload-help-list">
				<li>
					<div className="file-upload-help-li-header">
						<CheckCircle size={14} className="text-green-600" />
						<span>
							<strong>Time-Series Log:</strong> Must be in{" "}
							<code className="font-semibold">.log</code> format.
						</span>
					</div>
					<span className="file-upload-help-li-sub">
						Make sure you include a{" "}
						<span className="underline">live monitor sampler</span> in your job script
						file to obtain this log.
					</span>
					<span className="file-upload-help-li-sub">
						Sample monitoring command:{" "}
						<code>
							python /g/data/gb02/sg7549/test_jobs/psutil_logger.py & LOGGER_PID=$!
						</code>
					</span>
					<span className="file-upload-help-li-sub">
						Sample file name: <code>psutil_usage.log</code>,{" "}
						<code>psutil_usage_gpu.log</code>
					</span>
				</li>

				<li>
					<div className="file-upload-help-li-header">
						<CheckCircle size={14} className="text-green-600" />
						<span>Maximum file size: 200MB per file</span>
					</div>
				</li>
			</ul>
		</div>
	);
};

export default FileFormatSection2;
