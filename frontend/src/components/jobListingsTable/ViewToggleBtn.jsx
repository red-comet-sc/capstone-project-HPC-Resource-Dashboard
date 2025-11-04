import React from "react";
import { Maximize2, Minimize2 } from "lucide-react";

/**
 * Toggle button to switch between full and compact table views
 *
 * @param {boolean} isCompact - Current view mode
 * @param {function} onToggle - Toggle callback
 * @param {boolean} isNarrowScreen - Whether screen is narrow (auto-detected)
 */
export const ViewToggleButton = ({ isCompact, onToggle, isNarrowScreen }) => {
	return (
		<div className="toggle-btn">
			{/* Sliding background indicator */}
			<div
				className="toggle-indicator"
				style={{
					transform: isCompact ? "translateX(0)" : "translateX(100%)",
				}}
			/>
			{/* compact btn */}
			<button
				onClick={() => !isCompact && onToggle()}
				className={`toggle-segment ${isCompact ? "active" : ""}`}
				disabled={isCompact}
			>
				<Minimize2 size={12} />
				<span>Compact</span>
			</button>
			{/* full btn */}
			<button
				onClick={() => isCompact && onToggle()}
				className={`toggle-segment ${isCompact ? "" : "active"}`}
				disabled={!isCompact}
			>
				<Maximize2 size={12} />
				<span>Full</span>
			</button>

			{/* Scroll hint (shows only in full view on narrow screen) */}
			{/* {!isCompact && isNarrowScreen && (
				<span className="text-xs text-blue-600 hidden sm:inline">
					← Scroll horizontally →
				</span>
			)} */}
		</div>
	);
};
