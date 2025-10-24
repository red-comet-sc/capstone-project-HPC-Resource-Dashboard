import React from "react";
import { CheckCircle } from "lucide-react";

const FileFormatHelp = ({ maxFileSize }) => {
	return (
		<div className="file-upload-help">
			<h4 className="file-upload-help-title">File Format Requirements:</h4>
			<ul className="file-upload-help-list">
				<li>
					<div className="file-upload-help-li-header">
						<CheckCircle size={14} className="text-green-600" />
						<span>
							<strong>Job Final Snapshot Log:</strong> Must be in <code>.txt</code>{" "}
							format.
						</span>
					</div>
					<span className="file-upload-help-li-sub">
						Make sure you have <code>qstat -fx $PBS_JOBID</code> command in your job
						script file to obtain this log.
					</span>
				</li>
				{/* <li>
					<div className="file-upload-help-li-header">
						<CheckCircle size={14} className="text-green-600" />
						<span>
							<strong>Other Supporting Log Files:</strong> Must be in{" "}
							<code>.log</code>, <code>.txt</code>, or <code>.o&lt;jobid&gt;</code>{" "}
							format (e.g., <code>job.sh.o150844809</code>)
						</span>
					</div>
					<span className="file-upload-help-li-sub">
						Can be system default output file (ending in <code>.o</code>), or monitor
						output log file (ending in <code>.log</code>), or other output files from
						HPC :)
					</span>
				</li> */}
				<li>
					<div className="file-upload-help-li-header">
						<CheckCircle size={14} className="text-green-600" />
						<span>
							Maximum file size: {(maxFileSize / 1024 / 1024).toFixed(0)}MB per file
						</span>
					</div>
				</li>
			</ul>
		</div>
	);
};

export default FileFormatHelp;
