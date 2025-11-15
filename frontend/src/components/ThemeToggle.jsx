import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import React from "react";

const ThemeToggle = () => {
	const { theme, setTheme } = useTheme();

	const toggleTheme = () => {
		setTheme(theme === "light" ? "dark" : "light");
	};

	return (
		<button
			onClick={toggleTheme}
			className="
				relative
				rounded-sm
				bg-[var(--card-bg)]
				text-[var(--app-fg)]
				hover:bg-[var(--color-bg-hover)]
				hover:border-[var(--color-primary)]
				focus:outline-none
				focus:ring-2
				focus:ring-[var(--color-primary)]
				focus:ring-opacity-50
				transition-all duration-300
				hover:shadow-[var(--card-shadow-hover)]
				flex items-center justify-center
                w-10 h-10
			"
			aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
			style={{ padding: "10px" }}
		>
			{/* Container for icons */}
			<div className="relative w-5 h-5">
				{/* Sun icon */}
				<Sun
					className={`
						w-5 h-5 
						absolute top-0 left-0
						transition-all duration-500
						${theme === "light" ? "opacity-100 rotate-0 scale-100" : "opacity-0 rotate-90 scale-75"}
					`}
				/>

				{/* Moon icon */}
				<Moon
					className={`
						w-5 h-5 
						absolute top-0 left-0
						transition-all duration-500
						${theme === "dark" ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-75"}
					`}
				/>
			</div>
		</button>
	);
};

export default ThemeToggle;
