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
		<Modal isOpen={isOpen} onClose={onClose} title="Give this job a name" size="sm">
			<div className="flex flex-col gap-4">
				<div className="flex flex-col gap-4">
					<div className="flex flex-col gap-1">
						<div className="flex gap-2 items-center justify-items-start">
							<label htmlFor="project-name-input" className="">
								Job Name:
							</label>
							<input
								id="project-name-input"
								ref={projectNameInputRef}
								type="text"
								value={projectName}
								onChange={handleChange}
								onKeyPress={handleKeyPress}
								className={`${projectNameError ? "border-red-300" : ""}`}
								placeholder="e.g., Climate_Sim_v2"
								maxLength={50}
								autoComplete="off"
							/>
							<span className="text-indigo-600">*</span>
						</div>

						<p className="text-gray-500 text-xs mt-1 leading-snug text-left">
							2-50 characters: letters, numbers, spaces, _ , -
						</p>
					</div>

					{projectNameError && (
						<div className="error-div">
							<AlertCircle size={14} />
							<span>{projectNameError}</span>
						</div>
					)}
				</div>

				<div className="flex gap-4 justify-end">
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
