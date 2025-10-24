import React from "react";
import { Upload } from "lucide-react";
import FileListItem from "./FileListItem";

/**
 * FileList Component
 * Displays a list of uploaded files with add more button
 *
 * @param {Object} props
 * @param {Array} props.files - Array of file items
 * @param {Function} props.onRemove - Handler for removing a file
 * @param {Function} props.onAddMore - Handler for adding more files
 * @param {React.ReactNode} props.icon - Icon to use for each file
 */
const FileList = ({ files, onRemove, onAddMore, icon }) => {
	if (files.length === 0) {
		return null;
	}

	return (
		<div className="file-upload-file-list">
			{files.map((fileItem) => (
				<FileListItem
					key={fileItem.id}
					fileItem={fileItem}
					onRemove={onRemove}
					icon={icon}
				/>
			))}

			<button onClick={onAddMore} className="file-upload-add-more-btn">
				<Upload size={16} />
				Add More Files
			</button>
		</div>
	);
};

export default FileList;
