import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { jobsAPI } from "../api/client";
import { validateRequiredFile, validateOtherFile } from "../utils/fileValidation";

/**
 * useFileUpload Hook
 * Manages all file upload state and logic
 *
 * @param {Function} config.onUploadComplete - Callback when upload completes
 * @param {Function} config.onUploadError - Callback when upload fails
 * @param {number} config.maxFileSize - Maximum file size in bytes
 */
export const useFileUpload = ({
	onUploadComplete = null,
	onUploadError = null,
	maxFileSize = 200 * 1024 * 1024,
}) => {
	// State management
	const [jobScriptFile, setJobScriptFile] = useState(null);
	const [outputFiles, setOutputFiles] = useState([]);
	const [uploading, setUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	const [errors, setErrors] = useState({
		jobScript: "",
		output: "",
		header: "",
		desc: "",
	});
	const [dragActive, setDragActive] = useState({
		jobScript: false,
		output: false,
	});
	const [showProjectModal, setShowProjectModal] = useState(false);

	const navigate = useNavigate();

	// Refs
	const jobScriptInputRef = useRef(null);
	const outputInputRef = useRef(null);

	/**
	 * Handle Job Metadata Snapshot (.txt) selection
	 */
	const handleJobScriptSelect = (files) => {
		if (!files || files.length === 0) return;

		const file = files[0]; // Only take the first file
		const validation = validateRequiredFile(file, maxFileSize);

		if (!validation.valid) {
			setErrors((prev) => ({ ...prev, jobScript: validation.error }));
			return;
		}

		setJobScriptFile({
			id: Date.now(),
			file: file,
			name: file.name,
			size: file.size,
			status: "ready",
		});
		setErrors((prev) => ({ ...prev, jobScript: "" }));
	};

	/**
	 * Handle Output file selection (supports multiple files)
	 */
	const handleOutputFilesSelect = (files) => {
		if (!files || files.length === 0) return;

		const newFiles = [];
		const errorMessages = [];

		Array.from(files).forEach((file) => {
			const validation = validateOtherFile(file, maxFileSize);

			if (validation.valid) {
				// Check if a file with the same name already exists
				const isDuplicate = outputFiles.some((f) => f.name === file.name);
				if (!isDuplicate) {
					newFiles.push({
						id: Date.now() + Math.random(),
						file: file,
						name: file.name,
						size: file.size,
						status: "ready",
					});
				}
			} else {
				errorMessages.push(`${file.name}: ${validation.error}`);
			}
		});

		if (newFiles.length > 0) {
			setOutputFiles((prev) => [...prev, ...newFiles]);
			setErrors((prev) => ({ ...prev, output: "" }));
		}

		if (errorMessages.length > 0) {
			setErrors((prev) => ({
				...prev,
				output: errorMessages.join("; "),
			}));
		}
	};

	/**
	 * Remove Job Metadata Snapshot
	 */
	const removeJobScriptFile = () => {
		setJobScriptFile(null);
		setErrors((prev) => ({ ...prev, jobScript: "" }));
	};

	/**
	 * Remove Output file
	 */
	const removeOutputFile = (fileId) => {
		setOutputFiles((prev) => prev.filter((f) => f.id !== fileId));
		if (outputFiles.length <= 1) {
			setErrors((prev) => ({ ...prev, output: "" }));
		}
	};

	/**
	 * Handle drag events
	 */
	const handleDrag = (e, uploadType) => {
		e.preventDefault();
		e.stopPropagation();

		if (e.type === "dragenter" || e.type === "dragover") {
			setDragActive((prev) => ({ ...prev, [uploadType]: true }));
		} else if (e.type === "dragleave") {
			setDragActive((prev) => ({ ...prev, [uploadType]: false }));
		}
	};

	/**
	 * Handle file drop
	 */
	const handleDrop = (e, uploadType) => {
		e.preventDefault();
		e.stopPropagation();
		setDragActive((prev) => ({ ...prev, [uploadType]: false }));

		if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
			if (uploadType === "jobScript") {
				handleJobScriptSelect(e.dataTransfer.files);
			} else {
				handleOutputFilesSelect(e.dataTransfer.files);
			}
		}
	};

	/**
	 * Handle Parse Files button click - display project name modal
	 */
	const handleParseClick = () => {
		if (!jobScriptFile) {
			setErrors((prev) => ({ ...prev, jobScript: "Job Script file is required" }));
			return;
		}

		setShowProjectModal(true);
	};

	/**
	 * Handle project name submission and start upload
	 */
	const handleProjectNameSubmit = (projectName) => {
		setShowProjectModal(false);
		handleUpload(projectName);
	};

	/**
	 * Handle modal close
	 */
	const handleModalClose = () => {
		setShowProjectModal(false);
	};

	/**
	 * Handle upload
	 */
	const handleUpload = async (projectNameValue) => {
		// Validate required file
		if (!jobScriptFile) {
			setErrors((prev) => ({ ...prev, jobScript: "Job Script file is required" }));
			return;
		}

		setUploading(true);
		setUploadProgress(0);

		try {
			// Simulate progress update
			const progressInterval = setInterval(() => {
				setUploadProgress((prev) => {
					if (prev >= 90) {
						clearInterval(progressInterval);
						return 90;
					}
					return prev + 10;
				});
			}, 300);

			// Call backend API to upload Job Script
			console.log("Uploading Job Script:", jobScriptFile.file.name);
			console.log("Project Name:", projectNameValue);
			const jobResult = await jobsAPI.uploadJob(jobScriptFile.file, projectNameValue);
			console.log("Job uploaded successfully:", jobResult);

			clearInterval(progressInterval);
			setUploadProgress(100);

			// Upload successful
			setTimeout(() => {
				setUploading(false);
				if (onUploadComplete) {
					onUploadComplete({
						jobScript: jobScriptFile,
						outputFiles: outputFiles,
						jobResult: jobResult,
						jobId: jobResult?.job_id || jobResult?.id,
						projectName: projectNameValue,
					});
				}

				// Navigate to job explorer
				const jobId = jobResult?.job_id ?? jobResult?.id ?? "159815955.gadi-pbs";
				if (jobId) {
					navigate(`/job-explorer/${jobId}`, {
						state: {
							jobResult,
							projectName: projectNameValue,
						},
					});
				} else {
					const fallbackJobId = "159815955.gadi-pbs";
					navigate(`/job-explorer/${fallbackJobId}`, {
						state: { jobResult, projectName: projectNameValue },
					});
				}
			}, 500);
		} catch (error) {
			console.error("Upload failed:", error);
			setUploading(false);
			setUploadProgress(0);

			let errorMessage = "Upload failed. Please try again.";
			let errorDetails = "";

			// Handle different types of errors
			if (error.name === "APIError") {
				if (error.status === 422) {
					const errorData = error.data;
					console.log("Yes 422 error");
					if (errorData?.detail) {
						if (
							errorData.detail.message === "Duplicate job" &&
							errorData.detail.job_id
						) {
							console.log("Dup file detected, error:", errorData);
							const duplicateJobId = errorData.detail.job_id;
							errorMessage = "Duplicate Job Parse Request Detected";
							errorDetails = `This job has already been uploaded and parsed.\n\nYou can view the existing job details at: /job-explorer/${duplicateJobId}`;
						}
					} else if (Array.isArray(errorData?.detail)) {
						const errors = errorData.detail.map((e) => e.msg).join(", ");
						errorMessage = "Validation error";
						errorDetails = errors;
					} else {
						console.log("unknown error:", errorData);
						errorMessage = "Invalid file format";
						errorDetails =
							"Please check that your file is in current format as stated below :)";
					}
				} else if (error.status === 409) {
					console.log("409 error:", error.data);
					errorMessage = "Job already exists";
					errorDetails = "This job has already been uploaded to the system.";
				} else if (error.status === 500) {
					console.log("500 error:", error.data);
					errorMessage = "Server error";
					errorDetails = "The server encountered an error. Please try again later.";
				} else if (error.status === 413) {
					console.log("413 error:", error.data);
					errorMessage = "File too large";
					errorDetails = `Maximum file size is ${(maxFileSize / 1024 / 1024).toFixed(
						0
					)}MB.`;
				} else {
					console.log("unknown error:", error.data);
					errorMessage = error.message || errorMessage;
				}
			} else if (error.message) {
				if (
					error.message.includes("Failed to fetch") ||
					error.message.includes("NetworkError")
				) {
					console.log("Not API error");
					errorMessage = "Network error";
					errorDetails = "Cannot connect to server. Please check your connection.";
				} else {
					console.log("not API error, not fetch error:", error);
					errorMessage = error.message;
				}
			}

			// Show error
			const fullErrorMessage = errorDetails
				? `${errorMessage}\n${errorDetails}`
				: errorMessage;

			setErrors((prev) => ({
				...prev,
				jobScript: fullErrorMessage,
				header: errorMessage,
				desc: errorDetails,
			}));

			if (onUploadError) {
				onUploadError({
					...error,
					userMessage: errorMessage,
					details: errorDetails,
				});
			}
		}
	};

	/**
	 * Cancel upload
	 */
	const handleCancel = () => {
		setJobScriptFile(null);
		setOutputFiles([]);
		setErrors({ jobScript: "", output: "", header: "", desc: "" });
		setUploadProgress(0);
	};

	return {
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

		// Config
		maxFileSize,
	};
};
