import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
	Home,
	BarChart3,
	GitCompare,
	Download,
	Settings,
	ChevronRight,
	Activity,
	Menu,
	X,
} from "lucide-react";

const Navbar = () => {
	const location = useLocation();
	const [isOpen, setIsOpen] = useState(false);
	const navItems = [
		{ name: "Home", icon: <Home className="nav-icon" />, path: "/" },

		{
			name: "Job Explorer",
			icon: <Activity />,
			path: "/job-explorer",
		},
		// {
		// 	name: "Job Comparison",
		// 	icon: <GitCompare />,
		// 	path: "/job-comparison",
		// },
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

	const renderNavItem = (item) => {
		const isActive = location.pathname === item.path;

		return (
			<NavLink
				key={item.name}
				to={item.path}
				className={`nav-div ${isActive ? "active" : ""} `}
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
			{/* Hamburger Button - Hidden on desktop (lg:hidden) */}
			<button
				onClick={() => {
					console.log("clicked! isOpen:", isOpen);
					setIsOpen(!isOpen);
				}}
				className="fixed top-4 left-4 z-[60] lg:hidden bg-white p-3 rounded-lg shadow-lg hover:bg-gray-50 transition-all"
				aria-label="Toggle menu"
			>
				{isOpen ? (
					<X className="w-6 h-6 text-gray-900" />
				) : (
					<Menu className="w-6 h-6 text-gray-900" />
				)}
			</button>
			{/* Overlay */}
			{isOpen && <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />}
			<div className={`nav-bar ${isOpen ? "translate-x-0" : "-translate-x-full"}`}>
				<div className="logo-div">
					<Activity className="logo-icon text-indigo-600" />
					<span className="logo-name">PBSPulse</span>
					<span className="logo-ver">v.01</span>
				</div>
				<nav className="menus text-base">
					{/* main navs */}
					<div className="flex flex-col gap-1">{navItems.map(renderNavItem)}</div>
					<hr className="my-4 border-gray-200" />
					{/* settings nav */}
					{renderNavItem(settingsItem)}
				</nav>
			</div>
		</>
	);
};

export default Navbar;
