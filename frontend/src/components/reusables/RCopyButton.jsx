// components/reusables/RCopyButton.jsx
import React, { useState, useRef } from "react";
import { Copy, Check } from "lucide-react";
import confetti from "canvas-confetti";
import "../../styles/copyButton.css";

const RCopyButton = ({
	text,
	label,
	className = "",
	iconOnly = false,
	size = 14,
	showFireworks = false,
}) => {
	const [copied, setCopied] = useState(false);
	const buttonRef = useRef(null);

	const handleCopy = async (e) => {
		e.stopPropagation();

		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);

			if (showFireworks && buttonRef.current) {
				triggerLocalConfetti(buttonRef.current);
			}

			setTimeout(() => setCopied(false), 2000);
		} catch (err) {
			console.error("Failed to copy:", err);
		}
	};

	const triggerLocalConfetti = (element) => {
		const rect = element.getBoundingClientRect();

		// Calculate position relative to viewport (0-1 scale)
		const x = (rect.left + rect.width / 2) / window.innerWidth;
		const y = (rect.top + rect.height / 2) / window.innerHeight;

		// Small, localized burst
		confetti({
			particleCount: 25,
			angle: 90,
			spread: 60,
			origin: { x, y },
			colors: ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A", "#96CEB4"],
			startVelocity: 25,
			gravity: 1.2,
			scalar: 0.7,
			drift: 0,
			ticks: 100,
			zIndex: 1000,
		});
	};

	if (iconOnly) {
		return (
			<button
				ref={buttonRef}
				onClick={handleCopy}
				className={`relative inline-flex items-center transition-all ${className}`}
				title={copied ? "Copied!" : `Copy ${text}`}
			>
				{copied ? (
					<>
						<Check size={size} className="text-indigo-700" />
						<span className="copied-tooltip">Copied!</span>
					</>
				) : (
					<>
						<Copy size={size} className="text-gray-400" />
					</>
				)}
			</button>
		);
	}

	return (
		<button
			ref={buttonRef}
			onClick={handleCopy}
			className={`relative inline-flex items-center gap-2 transition-all ${className}`}
		>
			{copied ? (
				<>
					<Check size={size} className="text-indigo-500" />
					<span className="text-indigo-500 font-medium">{label || "Copied!"}</span>
					<span className="copied-tooltip">Copied!</span>
				</>
			) : (
				<>
					<Copy size={size} />
					<span>{label}</span>
				</>
			)}
		</button>
	);
};

export default RCopyButton;
