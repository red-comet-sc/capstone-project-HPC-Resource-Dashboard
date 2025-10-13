import React, { useState, useRef, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import Modal from "../Modal";
import { validateProjectName } from "../../utils/fileValidation";

/**
 * ProjectNameModal Component
 * Modal for entering and validating project name
 *
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Handler for closing the modal
 * @param {Function} props.onSubmit - Handler for submitting the project name
 */
const ProjectNameModal = ({ isOpen, onClose, onSubmit }) => {
	const [projectName, setProjectName] = useState("");
	const [projectNameError, setProjectNameError] = useState("");
	const projectNameInputRef = useRef(null);

	// Focus input when modal opens
	useEffect(() => {
		if (isOpen) {
			setTimeout(() => {
				projectNameInputRef.current?.focus();
			}, 100);
		}
	}, [isOpen]);

	// Reset state when modal closes
	useEffect(() => {
		if (!isOpen) {
			setProjectName("");
			setProjectNameError("");
		}
	}, [isOpen]);

	const handleSubmit = () => {
		const trimmedName = projectName.trim();
		const error = validateProjectName(trimmedName);

		if (error) {
			setProjectNameError(error);
			return;
		}

		onSubmit(trimmedName);
	};

	const handleKeyPress = (e) => {
		if (e.key === "Enter") {
			e.preventDefault();
			handleSubmit();
		}
	};

	const handleChange = (e) => {
		setProjectName(e.target.value);
		if (projectNameError) {
			setProjectNameError("");
		}
	};

	return (
		<Modal isOpen={isOpen} onClose={onClose} title="Enter Project Name" size="sm">
			<div className="project-name-modal-content flex flex-col gap-4">
				<div className="project-name-input-group flex flex-col gap-3">
					<div className="input-container">
						<label htmlFor="project-name-input" className="project-name-label">
							Project Name <span className="text-red-500">*</span>
						</label>
						<input
							id="project-name-input"
							ref={projectNameInputRef}
							type="text"
							value={projectName}
							onChange={handleChange}
							onKeyPress={handleKeyPress}
							className={`project-name-input border-b border-gray-400 ${
								projectNameError ? "project-name-input-error" : ""
							}`}
							placeholder="e.g., Climate_Simulation_v2"
							maxLength={50}
							autoComplete="off"
						/>
					</div>

					{projectNameError && (
						<div className="project-name-error">
							<AlertCircle size={14} />
							<span>{projectNameError}</span>
						</div>
					)}

					<p className="project-name-hint text-gray-500 text-sm mt-1 leading-snug">
						Allowed: letters, numbers, spaces, underscores and hyphens (2-50 characters)
					</p>
				</div>

				<div className="project-name-modal-actions w-full flex gap-18 justify-center">
					<button onClick={onClose} className="btn btn-secondary">
						Cancel
					</button>
					<button
						onClick={handleSubmit}
						className="btn btn-primary"
						disabled={!projectName.trim()}
					>
						Continue
					</button>
				</div>
			</div>
		</Modal>
	);
};

export default ProjectNameModal;
