import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
	Home,
	BarChart3,
	GitCompare,
	Download,
	Settings,
	ChevronRight,
	Activity,
} from "lucide-react";

const Navbar = () => {
	const location = useLocation();
	const navItems = [
		{ name: "Home", icon: <Home className="nav-icon" />, path: "/" },

		{
			name: "Job Explorer",
			icon: <Activity />,
			path: "/job-explorer",
		},
		{
			name: "Job Comparison",
			icon: <GitCompare />,
			path: "/job-comparison",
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

	const renderNavItem = (item) => {
		const isActive = location.pathname === item.path;

		return (
			<NavLink
				key={item.name}
				to={item.path}
				className={`nav-div ${isActive ? "active" : ""} `}
			>
				<div className="flex items-center gap-3">
					<span className="w-5 h-5">{item.icon}</span>
					<span className="font-medium">{item.name}</span>
				</div>
				<ChevronRight className="w-4 h-4" />
			</NavLink>
		);
	};

	return (
		<div className="nav-bar">
			<div className="logo-div">
				<Activity className="logo-icon" />
				<span className="logo-name">PBSPulse</span>
				<span className="logo-ver">v.01</span>
			</div>
			<nav className="menus">
				{/* main navs */}
				{navItems.map(renderNavItem)}
				<hr className="my-4 border-gray-200" />
				{/* settings nav */}
				{renderNavItem(settingsItem)}
			</nav>
		</div>
	);
};

export default Navbar;
