import React from "react";
import { X } from "lucide-react";
import { formatFileSize } from "../../utils/fileValidation";

/**
 * FileListItem Component
 * Displays a single uploaded file with remove button
 *
 * @param {Object} props
 * @param {Object} props.fileItem - File item object with id, name, size
 * @param {Function} props.onRemove - Handler for remove button click
 * @param {React.ReactNode} props.icon - Icon to display for the file
 */
const FileListItem = ({ fileItem, onRemove, icon }) => {
	return (
		<div className="file-upload-file-item">
			<div className="file-upload-file-icon">{icon}</div>
			<div className="file-upload-file-info">
				<p className="file-upload-file-name">{fileItem.name}</p>
				<p className="file-upload-file-size">{formatFileSize(fileItem.size)}</p>
			</div>
			<button
				onClick={() => onRemove(fileItem.id)}
				className="file-upload-file-remove"
				title="Remove file"
			>
				<X size={18} />
			</button>
		</div>
	);
};

export default FileListItem;
