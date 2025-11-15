import { Sun, Moon } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import React from "react";

const ThemeDropdown = () => {
	const { theme, setTheme } = useTheme();
	const [open, setOpen] = useState(false);
	const ref = useRef(null);

	const currentLabel = theme === "light" ? "Light" : theme === "dark" ? "Dark" : "System";
	const currentIcon =
		theme === "light" ? (
			<Sun className="w-4 h-4" />
		) : theme === "dark" ? (
			<Moon className="w-4 h-4" />
		) : (
			<Laptop2 className="w-4 h-4" />
		);

	// 点击外部关闭
	useEffect(() => {
		const handler = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
		document.addEventListener("mousedown", handler);
		return () => document.removeEventListener("mousedown", handler);
	}, []);

	return (
		<div ref={ref} className="relative">
			{/* 触发按钮 —— 使用 .btn-secondary 统一风格 */}
			<button
				className="btn btn-secondary w-full flex justify-between items-center"
				onClick={() => setOpen((v) => !v)}
			>
				<span className="flex items-center gap-2">
					{currentIcon}
					Theme: {currentLabel}
				</span>
				<ChevronDown
					className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
				/>
			</button>

			{/* 下拉菜单 —— 使用你 App.css 里的 dropdown 样式 */}
			{open && (
				<div className="dropdown-panel mt-2 left-0 right-0 z-[9999] fixed">
					<button
						className={`dropdown-item ${theme === "light" ? "is-active" : ""}`}
						onClick={() => {
							setTheme("light");
							setOpen(false);
						}}
					>
						<Sun className="w-4 h-4" />
						<span>Light</span>
						{theme === "light" && <span className="dot" />}
					</button>

					<button
						className={`dropdown-item ${theme === "dark" ? "is-active" : ""}`}
						onClick={() => {
							setTheme("dark");
							setOpen(false);
						}}
					>
						<Moon className="w-4 h-4" />
						<span>Dark</span>
						{theme === "dark" && <span className="dot" />}
					</button>

					<div className="dropdown-sep" />

					<button
						className={`dropdown-item ${theme === "system" ? "is-active" : ""}`}
						onClick={() => {
							setTheme("system");
							setOpen(false);
						}}
					>
						<Laptop2 className="w-4 h-4" />
						<span>System</span>
						{theme === "system" && <span className="dot" />}
					</button>
				</div>
			)}
		</div>
	);
};

export default ThemeDropdown;
