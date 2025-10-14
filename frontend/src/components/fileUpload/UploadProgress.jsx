import React from "react";

/**
 * UploadProgress Component
 * Displays upload progress with spinner and progress bar
 *
 * @param {number} props.progress - Upload progress percentage (0-100)
 * @param {string} props.message - Message to display during upload
 */
const UploadProgress = ({ progress = 0, message = "Analyzing ..." }) => {
	return (
		<div className="file-upload-progress">
			<div className="file-upload-progress-content">
				<div className="spinner mb-4"></div>
				<h3 className="text-lg font-semibold mb-2">{message}</h3>
				<p className="text-gray-600 mb-4">Please wait while we process your files</p>
				<div className="file-upload-progress-bar">
					<div
						className="file-upload-progress-bar-fill"
						style={{ width: `${progress}%` }}
					/>
				</div>
				<p className="text-sm text-gray-500 mt-2">{progress}% Complete</p>
			</div>
		</div>
	);
};

export default UploadProgress;
