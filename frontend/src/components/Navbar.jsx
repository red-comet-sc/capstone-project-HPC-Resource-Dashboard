import React, { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Home, BarChart3, Download, Settings, ChevronRight, Activity } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const Navbar = () => {
	const location = useLocation();
	const [isOpen, setIsOpen] = useState(false);
	const [isHovering, setIsHovering] = useState(false);

	const navItems = [
		{ name: "Home", icon: <Home className="nav-icon" />, path: "/" },
		{
			name: "Job Explorer",
			icon: <Activity />,
			path: "/job-explorer",
		},
		{
			name: "Heatmaps",
			icon: <BarChart3 />,
			path: "/heatmaps",
		},
		{
			name: "Export",
			icon: <Download />,
			path: "/export",
		},
	];

	const settingsItem = {
		name: "Settings",
		icon: <Settings />,
		path: "/settings",
	};

	// Edge detection for mobile
	useEffect(() => {
		const handleMouseMove = (e) => {
			// Only apply on mobile/tablet (below lg breakpoint)
			if (window.innerWidth >= 1024) return;

			// Define edge detection zone (left 20px of screen)
			const edgeZone = 40;

			if (e.clientX <= edgeZone) {
				setIsOpen(true);
			}
		};

		// Add mousemove listener
		document.addEventListener("mousemove", handleMouseMove);

		return () => {
			document.removeEventListener("mousemove", handleMouseMove);
		};
	}, []);

	// Close sidebar when clicking outside
	useEffect(() => {
		const handleClickOutside = (e) => {
			// Only on mobile
			if (window.innerWidth >= 1024) return;

			// Check if click is outside the navbar
			const navbar = document.querySelector(".nav-bar");
			if (navbar && !navbar.contains(e.target) && isOpen) {
				setIsOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, [isOpen]);

	const renderNavItem = (item) => {
		const isActive = location.pathname === item.path;

		return (
			<NavLink
				key={item.name}
				to={item.path}
				className={`nav-div ${isActive ? "active" : ""}`}
				onClick={() => {
					// Close sidebar on mobile after navigation
					if (window.innerWidth < 1024) {
						setIsOpen(false);
					}
				}}
			>
				<div className="flex items-center gap-3 justify-center">
					<span className="w-5 h-5 inline-flex items-center">{item.icon}</span>
					<span className="font-medium">{item.name}</span>
				</div>
				<ChevronRight className="w-4 h-4" />
			</NavLink>
		);
	};

	return (
		<>
			{/* Edge hover trigger zone - invisible div on left edge */}
			<div
				className="fixed left-0 top-0 bottom-0 w-5 z-50 lg:hidden"
				onMouseEnter={() => setIsOpen(true)}
				aria-hidden="true"
			/>

			{/* Overlay */}
			{isOpen && (
				<div
					className="fixed inset-0 bg-black/20 z-40 lg:hidden transition-opacity duration-600"
					onClick={() => setIsOpen(false)}
				/>
			)}

			{/* Navbar */}
			<div
				className={`nav-bar ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
				onMouseLeave={() => {
					// Only close on mouse leave for mobile
					if (window.innerWidth < 1024) {
						setIsOpen(false);
					}
				}}
			>
				<div className="logo-div">
					<Activity className="logo-icon text-indigo-600" />
					<span className="logo-name">PBSPulse</span>
					<span className="logo-ver">v.01</span>
				</div>
				<nav className="menus text-base h-full">
					{/* main navs */}
					<div className="flex flex-col gap-1">{navItems.map(renderNavItem)}</div>

					<hr className="my-4 border-gray-200" />
					<div
						className="h-full flex flex-col justify-between"
						style={{ paddingBottom: "60px" }}
					>
						{/* settings nav */}
						<div>{renderNavItem(settingsItem)}</div>
						{/* Theme Toggle */}
						<div className="flex justify-center">
							<ThemeToggle />
						</div>
					</div>
				</nav>
			</div>
		</>
	);
};

export default Navbar;
