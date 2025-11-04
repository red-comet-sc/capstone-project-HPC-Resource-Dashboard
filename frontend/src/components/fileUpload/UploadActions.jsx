import React from "react";
import { Upload } from "lucide-react";

/**
 * UploadActions Component
 * Renders the cancel and parse/upload action buttons
 *
 * @param {Function} props.onCancel - Handler for cancel button
 * @param {Function} props.onParse - Handler for parse/upload button
 * @param {boolean} props.canCancel - Whether cancel button should be enabled
 * @param {boolean} props.canParse - Whether parse button should be enabled
 */
const UploadActions = ({ onCancel, onParse, canCancel = false, canParse = false }) => {
	return (
		<div className="file-upload-actions">
			<button onClick={onCancel} className="btn btn-secondary" disabled={!canCancel}>
				Cancel
			</button>
			<button onClick={onParse} className="btn btn-primary" disabled={!canParse}>
				<Upload size={18} />
				{typeof window !== 'undefined' && (window.__UPLOAD_PRIMARY_LABEL__ || "Parse Files")}
			</button>
		</div>
	);
};

export default UploadActions;
