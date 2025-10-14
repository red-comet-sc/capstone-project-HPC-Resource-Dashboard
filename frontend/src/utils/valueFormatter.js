// time format util func
export function parseTimeToSeconds(timeStr) {
	if (!timeStr || typeof timeStr !== "string") return 0;

	let totalSeconds = 0;

	// Match hours (e.g., "3h")
	const hoursMatch = timeStr.match(/(\d+\.?\d*)h/);
	if (hoursMatch) {
		totalSeconds += parseFloat(hoursMatch[1]) * 3600;
	}

	// Match minutes (e.g., "38m")
	const minutesMatch = timeStr.match(/(\d+\.?\d*)m/);
	if (minutesMatch) {
		totalSeconds += parseFloat(minutesMatch[1]) * 60;
	}

	// Match seconds (e.g., "42s")
	const secondsMatch = timeStr.match(/(\d+\.?\d*)s/);
	if (secondsMatch) {
		totalSeconds += parseFloat(secondsMatch[1]);
	}

	return totalSeconds;
}

// unit format util func
export function parseSizeToBytes(sizeStr) {
	if (typeof sizeStr === "number") return sizeStr;
	if (!sizeStr || typeof sizeStr !== "string") return 0;

	// Remove spaces and convert to uppercase for consistent parsing
	const normalized = sizeStr.trim().toUpperCase();

	// Extract number and unit
	const match = normalized.match(/^([\d.]+)\s*([A-Z]*)$/);
	if (!match) return 0;

	const value = parseFloat(match[1]);
	const unit = match[2] || "B"; // Default to bytes if no unit

	const units = {
		B: 1,
		KB: 1024,
		MB: 1024 ** 2,
		GB: 1024 ** 3,
		TB: 1024 ** 4,
		PB: 1024 ** 5,
	};

	return value * (units[unit] || 1);
}
