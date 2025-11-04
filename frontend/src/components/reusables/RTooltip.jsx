import React, { useState } from "react";

/**
 * Custom tooltip component
 * @param {string} content - Tooltip text
 * @param {React.ReactNode} children - Element to wrap
 * @param {string} position - Tooltip position: 'top' | 'bottom' | 'left' | 'right'
 */
export const Tooltip = ({
	content,
	children,
	position = "top",
	delay = 300, // Delay in ms before showing
}) => {
	const [isVisible, setIsVisible] = useState(false);
	const [timeoutId, setTimeoutId] = useState(null);

	const handleMouseEnter = () => {
		const id = setTimeout(() => {
			setIsVisible(true);
		}, delay);
		setTimeoutId(id);
	};

	const handleMouseLeave = () => {
		if (timeoutId) {
			clearTimeout(timeoutId);
		}
		setIsVisible(false);
	};

	// Position classes
	const positionClasses = {
		top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
		bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
		left: "right-full top-1/2 -translate-y-1/2 mr-2",
		right: "left-full top-1/2 -translate-y-1/2 ml-2",
	};

	// Arrow classes
	const arrowClasses = {
		top: "top-full left-1/2 -translate-x-1/2 border-t-gray-900 border-l-transparent border-r-transparent border-b-transparent",
		bottom: "bottom-full left-1/2 -translate-x-1/2 border-b-gray-900 border-l-transparent border-r-transparent border-t-transparent",
		left: "left-full top-1/2 -translate-y-1/2 border-l-gray-900 border-t-transparent border-b-transparent border-r-transparent",
		right: "right-full top-1/2 -translate-y-1/2 border-r-gray-900 border-t-transparent border-b-transparent border-l-transparent",
	};

	return (
		<div
			className="relative inline-block"
			onMouseEnter={handleMouseEnter}
			onMouseLeave={handleMouseLeave}
		>
			{children}

			{isVisible && content && (
				<div
					className={`
            absolute z-50 px-3 py-2 
            text-xs text-white bg-gray-900 rounded-md shadow-lg
            max-w-xs whitespace-normal break-words
            pointer-events-none
            animate-fade-in
            ${positionClasses[position]}
          `}
					role="tooltip"
				>
					{content}
					{/* Arrow */}
					<div
						className={`
              absolute w-0 h-0 
              border-4
              ${arrowClasses[position]}
            `}
					/>
				</div>
			)}
		</div>
	);
};
