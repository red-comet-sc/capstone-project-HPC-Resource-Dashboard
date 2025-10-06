import React from "react";
import { NavLink } from "react-router-dom";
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
	const navItems = [
		{ name: "Home", icon: <Home className="w-5 h-5 inline-block mr-2" />, path: "/" },

		{
			name: "Job Explorer",
			icon: <Activity className="w-5 h-5 inline-block mr-2" />,
			path: "/job-explorer",
		},
		{
			name: "Job Comparison",
			icon: <GitCompare className="w-5 h-5 inline-block mr-2" />,
			path: "/job-comparison",
		},
		{
			name: "Heatmaps",
			icon: <BarChart3 className="w-5 h-5 inline-block mr-2" />,
			path: "/heatmaps",
		},
		{
			name: "Export",
			icon: <Download className="w-5 h-5 inline-block mr-2" />,
			path: "/export",
		},
		{
			name: "Settings",
			icon: <Settings className="w-5 h-5 inline-block mr-2" />,
			path: "/settings",
		},
	];

	return (
		<div className="nav-bar w-64 border border-gray-200 h-screen flex flex-col">
			<div className="logo">
				<Activity className="w-6 h-6 text-indigo-600 inline-block" />
				<span className="text-xl font-bold text-gray-900">PBSPulse</span>
				<span className="text-xs text-gray-500 ml-1">v.01</span>
			</div>
			<nav className="menu">
				{navItems.map((item) => (
					<NavLink
						key={item.name}
						to={item.path}
						className={({ isActive }) =>
							`block px-4 py-2 rounded hover:bg-gray-100 transition-colors ${
								isActive ? "bg-gray-200 font-semibold" : "text-gray-700"
							}`
						}
					>
						{item.icon}
						{item.name}
					</NavLink>
				))}
			</nav>
		</div>
	);
};

export default Navbar;
