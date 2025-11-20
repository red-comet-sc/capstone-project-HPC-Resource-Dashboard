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
	preferReturnMinimal = false,
}) => {
	// State management
	const [jobScriptFile, setJobScriptFile] = useState(null);
	const [outputFiles, setOutputFiles] = useState([]);
	const [uploading, setUploading] = useState(false);
	const [uploadProgress, setUploadProgress] = useState(0);
	// note: change error format for now [Sloan]
	// const [errors, setErrors] = useState({
	// 	jobScript: "",
	// 	output: "",
	// 	header: "",
	// 	desc: "",
	// });
	const [errors, setErrors] = useState({
		requiredFile: { errorTitle: "", errorMsg: "", errorSubmsg: "" },
		// TODO: change output to otherFiles when dealing w other files errors
		output: "",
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
			setErrors((prev) => ({
				...prev,
				requiredFile: {
					errorTitle: "Invalid File",
					errorMsg: validation.error,
					errorSubmsg: "",
				},
			}));
			return;
		}

		setJobScriptFile({
			id: Date.now(),
			file: file,
			name: file.name,
			size: file.size,
			status: "ready",
		});
		setErrors((prev) => ({
			...prev,
			requiredFile: { errorTitle: "", errorMsg: "", errorSubmsg: "" },
		}));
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
				// console.error("[output] file validation fails");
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
		setErrors((prev) => ({
			...prev,
			requiredFile: { errorTitle: "", errorMsg: "", errorSubmsg: "" },
		}));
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

	// IDEA: maybe this is no needed, cuz btn is disabled when no file is uploaded anyway
	/**
	 * Handle Parse Files button click - display project name modal
	 */
	const handleParseClick = () => {
		if (!jobScriptFile) {
			setErrors((prev) => ({
				...prev,
				requiredFile: {
					errorTitle: "Job Script file is required",
					errorMsg: "",
					errorSubmsg: "",
				},
			}));
			return;
		}
		// Validate file again before opening modal
		const validation = validateRequiredFile(jobScriptFile.file, maxFileSize);

		if (!validation.valid) {
			setErrors((prev) => ({
				...prev,
				requiredFile: {
					errorTitle: "Invalid File",
					errorMsg: validation.error,
					errorSubmsg: "",
				},
			}));
			return; // ← Stop here, don't open modal
		}

		// Clear any previous errors
		setErrors((prev) => ({
			...prev,
			requiredFile: { errorTitle: "", errorMsg: "", errorSubmsg: "" },
		}));

		// All validation passed, open modal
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
			setErrors((prev) => ({
				...prev,
				requiredFile: {
					errorTitle: "Job Script file is required",
					errorMsg: "",
					errorSubmsg: "",
				},
			}));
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
			// console.log("Uploading Job Script:", jobScriptFile.file.name);
			// console.log("Project Name:", projectNameValue);
			const jobResult = await jobsAPI.uploadJob(jobScriptFile.file, projectNameValue, {
				preferReturnMinimal,
			});
			// console.log("Job uploaded successfully:", jobResult);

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
				// TODO: curr: pass id by link, consider changing to passing state
				const id = jobResult?.job_id || "";

				if (preferReturnMinimal) {
					onUploadComplete?.({ jobId: id, jobResult });
					return;
				}
				if (id) {
					// console.log("Navigating to:", `/job-explorer/${id}`);
					// console.log("With state:", { jobResult });
					navigate(`/job-explorer/${id}`, {
						state: {
							jobResult: jobResult,
						},
					});
				} else {
					// console.error("No job ID returned from API:", jobResult);
					navigate(`/job-explorer`, {
						state: {
							jobResult: jobResult,
						},
					});
				}
				if (!preferReturnMinimal) {
					const id = jobResult?.job_id || "";
					if (id) {
						// console.log("Navigating to:", `/job-explorer/${id}`);
						// console.log("With state:", { jobResult });
						navigate(`/job-explorer/${id}`, { state: { jobResult } });
					} else {
						// console.error("No job ID returned from API:", jobResult);
						navigate(`/job-explorer`, { state: { jobResult } });
					}
				}
			}, 500);
		} catch (error) {
			// console.error("Upload failed:", error);
			setUploading(false);
			setUploadProgress(0);

			let errorMessage = "Upload failed. Please try again.";
			let errorDetails = "";
			let duplicateJobId = "";

			// Handle different types of errors
			// note: refactored this section based on existing error codes [Sloan]
			if (error.name === "APIError") {
				switch (error.status) {
					case 400:
						// Decoding/Parsing Error
						// console.error("400 error", error.data);
						errorMessage = "File processing error";
						errorDetails =
							error.data?.detail?.message ||
							"The file could not be decoded or parsed. Please check the file format and content.";
						break;

					case 404:
						// Not Found
						// console.error("404 error:", error.data);
						errorMessage = "Resource not found";
						errorDetails =
							error.data?.detail?.message ||
							"The requested resource could not be found.";
						break;

					case 415:
						// Unsupported Media Type -> checked before parser btn, maybe no need [TODO]
						// console.error("415 error:", error.data);
						errorMessage = "Unsupported file type";
						errorDetails =
							error.data?.detail?.message ||
							"This file type is not supported. Please upload a valid log file.";
						break;

					case 422:
						// Validation Error/Duplicate Upload
						// console.error("422 error:", error.data);
						const errorData = error.data;

						if (errorData?.detail) {
							// dup?
							if (
								errorData.detail.message === "Duplicate job" &&
								errorData.detail.job_id
							) {
								// console.error("Duplicate file detected:", errorData);
								duplicateJobId = errorData.detail.job_id;
								errorMessage = "You already parsed this job!";
								errorDetails = "This job has already been uploaded and parsed.";
							}
							// valid format?
							else if (Array.isArray(errorData.detail)) {
								const errors = errorData.detail
									.map((e) => e.msg || e.message)
									.join(", ");
								errorMessage = "Validation error";
								errorDetails = errors || "One or more fields failed validation.";
							}
							// other validation error
							else {
								errorMessage =
									errorData.detail.message ||
									"One or more fields failed validation";
								errorDetails =
									"Please check that your file meets all requirements and is a valid job log file :)";
							}
						}
						break;

					case 500:
						// Internal Server Error / Catch-all)
						// console.error("500 error:", error.data);
						errorMessage = "Server error";
						errorDetails =
							error.data?.detail?.message ||
							"The server encountered an unexpected error. Please try again later.";
						break;

					// // file too large -> checked in fileValidation, no need
					// case 413:
					// 	console.error("413 error - File too large:", error.data);
					// 	errorMessage = "File too large";
					// 	errorDetails = `Maximum file size is ${(maxFileSize / 1024 / 1024).toFixed(
					// 		0
					// 	)}MB.`;
					// 	break;

					default:
						// console.error(`Unhandled error status ${error.status}:`, error.data);
						errorMessage = error.data?.detail?.message || error.message || errorMessage;
						errorDetails = "An unexpected error occurred.";
				}
			} else if (error.message) {
				// Network errors
				if (
					error.message.includes("Failed to fetch") ||
					error.message.includes("NetworkError")
				) {
					// console.error("Network error:", error);
					errorMessage = "Network error";
					errorDetails = "Cannot connect to server. Please check your connection.";
				} else {
					// console.error("Other error:", error);
					errorMessage = error.message;
				}
			}

			// update errors to show on page
			const newError = {
				errorTitle: errorMessage,
				errorMsg: errorDetails,
				errorSubmsg: duplicateJobId ? `/job-explorer/${duplicateJobId}` : "",
			};

			setErrors((prev) => ({
				...prev,
				requiredFile: newError,
			}));

			// console.error("curr errors state:", newError);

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
		setErrors({
			requiredFile: { errorTitle: "", errorMsg: "", errorSubmsg: "" },
			output: "",
		});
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
		handleUpload,

		// Config
		maxFileSize,
		preferReturnMinimal,
	};
};
