import React from "react";
import { CheckCircle } from "lucide-react";

const FileFormatHelp = ({ maxFileSize }) => {
	return (
		<div className="file-upload-help">
			<h4 className="file-upload-help-title">File Format Requirements:</h4>
			<ul className="file-upload-help-list">
				<li>
					<CheckCircle size={14} className="text-green-600" />
					<span>
						<strong>Job Metadata Snapshot:</strong> Must be in <code>.txt</code> format
					</span>
				</li>
				<li>
					<CheckCircle size={14} className="text-green-600" />
					<span>
						<strong>Job Output & Performance Logs:</strong> Must be in <code>.log</code>
						, <code>.txt</code>, or <code>.o&lt;jobid&gt;</code> format (e.g.,{" "}
						<code>job.sh.o150844809</code>)
					</span>
				</li>
				<li>
					<CheckCircle size={14} className="text-green-600" />
					<span>
						Maximum file size: {(maxFileSize / 1024 / 1024).toFixed(0)}MB per file
					</span>
				</li>
			</ul>
		</div>
	);
};

export default FileFormatHelp;
