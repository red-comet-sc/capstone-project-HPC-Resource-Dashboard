// components/reusables/CopyButton.jsx
import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

const RCopyButton = ({ text, label, className = "" }) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch (err) {
			console.error("Failed to copy:", err);
		}
	};

	return (
		<button
			onClick={handleCopy}
			className={`${className} inline-flex items-center gap-2 transition-all`}
		>
			{copied ? (
				<>
					<Check size={14} className="text-indigo-800" />
					<span className="text-indigo-800 font-medium">Copied!</span>
				</>
			) : (
				<>
					<Copy size={14} />
					<span>{label}</span>
				</>
			)}
		</button>
	);
};

export default RCopyButton;
