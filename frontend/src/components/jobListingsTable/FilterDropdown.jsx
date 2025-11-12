// src/components/jobListings/FilterDropdown.jsx
import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

/**
 * Animated Filter Dropdown Component
 * @param {string} label - Dropdown label
 * @param {string} value - Current selected value
 * @param {Array} options - Array of {value, label} objects
 * @param {Function} onChange - Callback when selection changes
 * @param {string} placeholder - Placeholder text
 * @param {boolean} disabled - Whether dropdown is disabled
 */
export const FilterDropdown = ({
	label,
	value,
	options = [],
	onChange,
	placeholder = "All",
	disabled = false,
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const dropdownRef = useRef(null);

	// Close dropdown when clicking outside
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
			}
		};

		if (isOpen) {
			document.addEventListener("mousedown", handleClickOutside);
		}

		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [isOpen]);

	const handleSelect = (selectedValue) => {
		onChange(selectedValue);
		setIsOpen(false);
	};

	// Get display label for current value
	const getDisplayLabel = () => {
		if (!value) return placeholder;
		const option = options.find((opt) => opt.value === value);
		return option ? option.label : placeholder;
	};

	return (
		<div className="filter-dropdown" ref={dropdownRef}>
			{/* Dropdown Button */}
			<button
				type="button"
				onClick={() => !disabled && setIsOpen(!isOpen)}
				disabled={disabled}
				className={`filter-dropdown-button ${isOpen ? "active" : ""} ${
					disabled ? "disabled" : ""
				}`}
			>
				<div className="filter-dropdown-content">
					<span className="filter-dropdown-label">{label}</span>
					<span className="filter-dropdown-value">{getDisplayLabel()}</span>
				</div>
				<ChevronDown
					size={16}
					className={`filter-dropdown-icon ${isOpen ? "rotate" : ""}`}
				/>
			</button>

			{/* Dropdown Menu */}
			{isOpen && (
				<div className="filter-dropdown-menu">
					{/* Clear/All option */}
					<div
						className={`filter-dropdown-item ${!value ? "selected" : ""}`}
						onClick={() => handleSelect("")}
					>
						<span>{placeholder}</span>
						{!value && <Check size={16} className="check-icon" />}
					</div>

					{/* Options */}
					{options.map((option) => (
						<div
							key={option.value}
							className={`filter-dropdown-item ${
								value === option.value ? "selected" : ""
							}`}
							onClick={() => handleSelect(option.value)}
						>
							<span>{option.label}</span>
							{value === option.value && <Check size={16} className="check-icon" />}
						</div>
					))}

					{/* Empty state */}
					{options.length === 0 && (
						<div className="filter-dropdown-empty">No options available</div>
					)}
				</div>
			)}
		</div>
	);
};
