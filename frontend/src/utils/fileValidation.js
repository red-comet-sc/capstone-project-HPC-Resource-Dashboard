/**
 * File Validation Utilities
 * Pure functions for validating and formatting files
 */

/**
 * Validate required txt file format (must be .txt)
 * @param {File} file - The file to validate
 * @param {number} maxFileSize - Maximum allowed file size in bytes
 * @returns {{valid: boolean, error: string}}
 */
export const validateRequiredFile = (file, maxFileSize) => {
	// Check file extension
	const fileName = file.name.toLowerCase();
	if (!fileName.endsWith(".txt")) {
		console.error("required file extension not right");
		return {
			valid: false,
			error: "File must be in .txt format",
		};
	}

	// Check file size
	if (file.size > maxFileSize) {
		console.error("required file size not right");
		return {
			valid: false,
			error: `File size exceeds maximum limit of ${(maxFileSize / 1024 / 1024).toFixed(0)}MB`,
		};
	}

	return { valid: true, error: "" };
};

/**
 * Validate Output file format (.log, .txt, .o<jobid>)
 * @param {File} file - The file to validate
 * @param {number} maxFileSize - Maximum allowed file size in bytes
 * @returns {{valid: boolean, error: string}}
 */
export const validateOtherFile = (file, maxFileSize) => {
	const fileName = file.name.toLowerCase();

	// Check extension
	const validExtensions = [".log", ".txt"];
	const hasValidExtension = validExtensions.some((ext) => fileName.endsWith(ext));

	// Check .o<jobid> format (e.g., job.sh.o150844809)
	const jobIdPattern = /\.o\d+$/i;
	const hasJobIdFormat = jobIdPattern.test(fileName);

	if (!hasValidExtension && !hasJobIdFormat) {
		return {
			valid: false,
			error: "File must be in .log, .txt, or .o<jobid> format",
		};
	}

	// Check file size
	if (file.size > maxFileSize) {
		return {
			valid: false,
			error: `File size exceeds maximum limit of ${(maxFileSize / 1024 / 1024).toFixed(0)}MB`,
		};
	}

	return { valid: true, error: "" };
};

/**
 * Format file size for display
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size string
 */
export const formatFileSize = (bytes) => {
	if (bytes === 0) return "0 Bytes";
	const k = 1024;
	const sizes = ["Bytes", "KB", "MB", "GB"];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
};

/**
 * Validate Project Name
 * @param {string} name - Project name to validate
 * @returns {string} Error message or empty string if valid
 */
export const validateProjectName = (name) => {
	if (!name || name.trim() === "") {
		return "Project name is required";
	}

	if (name.length < 2) {
		return "Project name must be at least 2 characters";
	}

	if (name.length > 50) {
		return "Project name must not exceed 50 characters";
	}

	// Only letters, numbers, underscores, hyphens, and spaces are allowed
	const validPattern = /^[a-zA-Z0-9_\- ]+$/;
	if (!validPattern.test(name)) {
		return "Project name can only contain letters, numbers, spaces, underscores and hyphens";
	}

	return "";
};
