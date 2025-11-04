import React from "react";
import { FileText, File } from "lucide-react";
import { useFileUpload } from "../../hooks/useFileUpload";
import UploadProgress from "./UploadProgress";
import FileUploadSection from "./FileUploadSection";
import FileDropzone from "./FileDropzone";
import FileListItem from "./FileListItem";
import FileList from "./FileList";
import UploadActions from "./UploadActions";
import ProjectNameModal from "./ProjectNameModal";
import FileFormatHelp from "./FileFormatSection";

/**
 * FileUpload Component (Refactored)
 * Dual-entry file upload component, supports different file format validation
 *
 * @param {Function} props.onUploadComplete - Callback function when upload is complete
 * @param {Function} props.onUploadError - Callback function when upload fails
 * @param {number} props.maxFileSize - Maximum file size (bytes), default 200MB
 * @param {boolean} props.preferReturnMinimal - If true, set header "Prefer: return=minimal"
 * @param {string} props.nextButtonLabel - Primary button label (default "Next")
 */
const FileUpload = ({
	onUploadComplete = null,
	onUploadError = null,
	maxFileSize = 200 * 1024 * 1024,
	preferReturnMinimal = false,
	nextButtonLabel = "Next",
	// maxFileSize = 1, // dev purpose only
}) => {
	const {
		// State
		jobScriptFile,
		outputFiles,
		uploading,
		uploadProgress,
		errors,
		dragActive,
		showProjectModal,

		// Refs
		jobScriptInputRef,
		outputInputRef,

		// Handlers
		handleJobScriptSelect,
		handleOutputFilesSelect,
		removeJobScriptFile,
		removeOutputFile,
		handleDrag,
		handleDrop,
		handleParseClick,
		handleProjectNameSubmit,
		handleModalClose,
		handleCancel,
	} = useFileUpload({ 
		onUploadComplete, 
		onUploadError, 
		maxFileSize,
		preferReturnMinimal
	 });

	// If uploading, show progress UI
	if (uploading) {
		return <UploadProgress progress={uploadProgress} />;
	}

	return (
		<div className="file-upload-container">
			{/* required file upload area */}
			<FileUploadSection
				icon={<FileText size={20} className="text-purple-600" />}
				title="Upload Job Final Snapshot File"
				required
				subtitle={
					<>
						Required format: <code>.txt</code>
					</>
				}
				error={errors.requiredFile}
			>
				{!jobScriptFile ? (
					<FileDropzone
						onFilesSelect={handleJobScriptSelect}
						accept=".txt"
						multiple={false}
						dragActive={dragActive.jobScript}
						error={errors.jobScript}
						maxFileSize={maxFileSize}
						inputRef={jobScriptInputRef}
						onDragEnter={(e) => handleDrag(e, "jobScript")}
						onDragLeave={(e) => handleDrag(e, "jobScript")}
						onDragOver={(e) => handleDrag(e, "jobScript")}
						onDrop={(e) => handleDrop(e, "jobScript")}
					/>
				) : (
					<FileListItem
						fileItem={jobScriptFile}
						onRemove={removeJobScriptFile}
						icon={<FileText size={20} className="text-purple-600" />}
					/>
				)}
			</FileUploadSection>

			{/* Job Output & Performance Logs upload area */}
			{/* <FileUploadSection
				icon={<File size={20} className="text-blue-600" />}
				title="Upload Other Supporting Log Files"
				required={false}
				subtitle={
					<>
						Accepted formats: <code>.log</code>, <code>.txt</code>,{" "}
						<code>.o&lt;jobid&gt;</code>
					</>
				}
				error={errors.output}
			>
				<FileDropzone
					onFilesSelect={handleOutputFilesSelect}
					accept=".log,.txt,.o*"
					multiple={true}
					dragActive={dragActive.output}
					error={errors.output}
					maxFileSize={maxFileSize}
					inputRef={outputInputRef}
					onDragEnter={(e) => handleDrag(e, "output")}
					onDragLeave={(e) => handleDrag(e, "output")}
					onDragOver={(e) => handleDrag(e, "output")}
					onDrop={(e) => handleDrop(e, "output")}
				/>

				<FileList
					files={outputFiles}
					onRemove={removeOutputFile}
					onAddMore={() => outputInputRef.current?.click()}
					icon={<File size={20} className="text-blue-600" />}
				/>
			</FileUploadSection> */}

			{/* Action buttons */}
			<UploadActions
				onCancel={handleCancel}
				onParse={handleParseClick}
				canCancel={jobScriptFile || outputFiles.length > 0}
				canParse={!!jobScriptFile && !errors.requiredFile.errorTitle && !errors.output}
				parseLabel={nextButtonLabel}
			/>

			{/* Project name modal */}
			<ProjectNameModal
				isOpen={showProjectModal}
				onClose={handleModalClose}
				onSubmit={handleProjectNameSubmit}
			/>

			{/* File format instructions */}
			<FileFormatHelp maxFileSize={maxFileSize} />
		</div>
	);
};

export default FileUpload;
