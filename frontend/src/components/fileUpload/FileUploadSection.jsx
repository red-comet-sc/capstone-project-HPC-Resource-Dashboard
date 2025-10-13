import React from "react";
import { AlertCircle } from "lucide-react";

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
				{icon}
				<div>
					<h3 className="file-upload-section-title">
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

			{error && (
				<div className="file-upload-error">
					<AlertCircle size={16} />
					<span>{error}</span>
				</div>
			)}
		</div>
	);
};

export default FileUploadSection;
