// components/ErrorDisplay.jsx
import React from "react";
import { Ban, TriangleAlert, Info } from "lucide-react";

/**
 * Reusable error display component for the HPC Resource Dashboard
 *
 * @param {string} title - Error title/heading
 * @param {string} message - Error message to display
 * @param {Function} onRetry - Optional retry callback function
 * @param {string} variant - Error severity: 'error', 'warning', 'info'
 * @param {React.ReactNode} children - Optional additional content
 */
const RErrorDiv = ({ title = "Error", message, onRetry = null, variant = "error", children }) => {
	// Variant styles
	const variants = {
		error: {
			icon: <Ban size={40} />,
		},
		warning: {
			icon: <TriangleAlert size={40} />,
		},
		info: {
			icon: <Info size={40} />,
		},
	};

	const style = variants[variant] || variants.error;

	return (
		<div className={`card w-full p-6 `}>
			<div className="flex gap-2">
				{/* icon */}
				<span className="flex-1 grid items-center justify-center text-indigo-500">
					{style.icon}
				</span>
				{/* text */}
				<div className="flex-2 flex flex-col gap-3 text-left justify-center">
					<h3 className={`font-semibold text-2xl`}>Hmm.. {title}</h3>
					{message && <p className="text-base">{message}</p>}
					{children && <div>{children}</div>}
					{onRetry && (
						<button
							onClick={onRetry}
							className={`mt-4 px-4 py-2 text-white rounded transition-colors`}
						>
							Retry
						</button>
					)}
				</div>
			</div>
		</div>
	);
};

export default RErrorDiv;
