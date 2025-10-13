import React from "react";
import { AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * FileUploadSection Component
 * Wrapper for file upload sections with header and error display
 *
 * @param {React.ReactNode} props.icon - Icon for the section
 * @param {string} props.title - Section title
 * @param {boolean} props.required - Whether this section is required
 * @param {string} props.subtitle - Subtitle with format information
 * @param {string} props.error - Error message to display
 * @param {React.ReactNode} props.children - Child components
 */
const FileUploadSection = ({ icon, title, required = false, subtitle, error, children }) => {
	return (
		<div className="file-upload-section">
			<div className="file-upload-section-header">
				<div>
					<h3 className="file-upload-section-title">
						{icon}
						{title}
						{required && <span className="text-red-500 ml-1">*</span>}
						{!required && (
							<span className="text-gray-500 ml-2 text-sm font-normal">
								(Optional)
							</span>
						)}
					</h3>
					<p className="file-upload-section-subtitle">{subtitle}</p>
				</div>
			</div>

			{children}

			{error && (error.errorTitle || error.errorMsg) && (
				<div className="file-upload-error">
					<AlertCircle size={16} />
					{/* changed error type to format this part w link to existing jobs */}
					<div className="text-left">
						{error.errorTitle && <strong>{error.errorTitle}</strong>}
						{error.errorMsg && <p>{error.errorMsg}</p>}
						{error.errorSubmsg && (
							<Link
								to={error.errorSubmsg}
								className="inline-flex items-center gap-1.5 text-indigo-600 hover:text-indigo-800
										   underline decoration-indigo-400 hover:decoration-indigo-600
										   underline-offset-2 transition-colors font-medium"
							>
								View existing job → {error.errorSubmsg}
							</Link>
						)}
					</div>
				</div>
			)}
		</div>
	);
};

export default FileUploadSection;
