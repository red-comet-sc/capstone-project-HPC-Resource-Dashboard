import React, { useRef, useState } from "react";
import { Upload, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { useTimeSeriesUpload } from "../../hooks/useJobData";

const TimeSeriesUpload = ({ jobId, onUploadComplete }) => {
	const inputRef = useRef(null);

	const { uploading, uploadStatus, uploadFiles } = useTimeSeriesUpload(jobId, onUploadComplete);

	const handleFileSelect = (e) => {
		const selectedFiles = Array.from(e.target.files);
		if (selectedFiles.length > 0) {
			uploadFiles(selectedFiles);
		}
		// Reset input to allow re-uploading the same file
		e.target.value = "";
	};

	const handleButtonClick = () => {
		if (!uploading) {
			inputRef.current?.click();
		}
	};

	return (
		<div className="relative inline-block group">
			{/* Hidden file input */}
			<input
				ref={inputRef}
				type="file"
				multiple
				accept=".log,.txt"
				onChange={handleFileSelect}
				className="hidden"
				disabled={uploading}
			/>

			{/* Button */}
			<div
				onClick={handleButtonClick}
				className={`flex items-center gap-2 bg-[var(--color-bg-light-btn)] text-[var(--app-fg)] text-xs lg:text-sm 2xl:text-[17px] rounded-lg hover:bg-indigo-200 hover:text-black transition-colors duration-400 cursor-pointer shadow-sm ${
					uploading ? "opacity-50 cursor-not-allowed" : ""
				}`}
				style={{ padding: "10px" }}
			>
				{uploading ? (
					<Loader2 size={18} className="animate-spin" />
				) : uploadStatus === "success" ? (
					<CheckCircle2 size={18} className="text-emerald-600" />
				) : uploadStatus === "error" ? (
					<AlertCircle size={18} className="text-red-600" />
				) : (
					<Upload size={18} />
				)}

				{uploading
					? "Uploading..."
					: uploadStatus === "success"
					? "Upload Successful!"
					: uploadStatus === "error"
					? "Upload Failed"
					: "Upload Time-series Log File"}
			</div>

			{/* Tooltip hint */}
			<div
				className="absolute left-1/2 -translate-x-1/2 top-full text-xs text-gray-500 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
				style={{ marginTop: "5px" }}
			>
				Upload .log file for detailed analysis
			</div>
		</div>
	);
};

export default TimeSeriesUpload;
