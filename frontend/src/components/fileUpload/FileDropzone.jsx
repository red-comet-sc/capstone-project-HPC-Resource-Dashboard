import React, { useRef, useMemo } from "react";
import { Upload } from "lucide-react";

/**
 * FileDropzone Component
 * Reusable drag-and-drop file upload zone
 *
 * @param {Function} props.onFilesSelect - Callback when files are selected
 * @param {string} props.accept - Accepted file types (e.g., ".txt")
 * @param {boolean} props.multiple - Allow multiple file selection
 * @param {boolean} props.dragActive - Whether drag is currently active
 * @param {string} props.error - Error message to display
 * @param {number} props.maxFileSize - Maximum file size in bytes
 * @param {React.RefObject} props.inputRef - Reference to the file input element
 * @param {Function} props.onDragEnter - Drag enter handler
 * @param {Function} props.onDragLeave - Drag leave handler
 * @param {Function} props.onDragOver - Drag over handler
 * @param {Function} props.onDrop - Drop handler
 */
const FileDropzone = ({
	onFilesSelect,
	accept,
	multiple = false,
	dragActive = false,
	error = "",
	maxFileSize,
	inputRef,
	onDragEnter,
	onDragLeave,
	onDragOver,
	onDrop,
}) => {
	const fallbackRef = useRef(null);
	const mergedRef = useMemo(() => inputRef ?? fallbackRef, [inputRef]);
	const handleChange = (e) => {
		if (e.target.files && e.target.files.length > 0) {
			onFilesSelect?.(e.target.files);
		}
	};

	return (
		<div
			className={`file-upload-dropzone ${dragActive ? "file-upload-dropzone-active" : ""} ${
				error && (error.errorTitle || error.errorMsg) ? "file-upload-dropzone-error" : ""
			}`}
			onDragEnter={onDragEnter}
			onDragLeave={onDragLeave}
			onDragOver={onDragOver}
			onDrop={onDrop}
			onClick={() => mergedRef?.current?.click()}
		>
			<Upload size={32} className="text-gray-400 mb-3" />
			<div className="flex flex-col gap-2 items-center justify-center">
				<button
					// onClick={() => inputRef.current?.click()}
					onClick={(e) => {
						e.stopPropagation();
						mergedRef?.current?.click();
					}}
					className="btn btn-secondary mb-2"
					type="button"
				>
					Select {multiple ? "Files" : "File"}
				</button>
				<p className="text-sm text-gray-600">or drag and drop</p>
				<p className="text-xs text-gray-500 mt-2">
					{multiple ? "Multiple files allowed • " : ""}Max file size:{" "}
					{(maxFileSize / 1024 / 1024).toFixed(0)}MB{multiple ? " each" : ""}
				</p>
			</div>
			<input
				ref={mergedRef}
				type="file"
				accept={accept}
				multiple={multiple}
				onChange={handleChange}
				className="hidden"
			/>
		</div>
	);
};

export default FileDropzone;
