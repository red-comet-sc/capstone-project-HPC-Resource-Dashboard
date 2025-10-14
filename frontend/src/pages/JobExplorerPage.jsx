import React, { useState } from "react";
import RecentUploads from "../components/RecentUploads";

const JobExplorerPage = () => {
	const [recentRefreshKey, setRecentRefreshKey] = useState(0);
	return (
		<div className="flex flex-col gap-4 justify-center w-full">
			<div className="header-container">
				<div className="header-text">Job Explorer</div>
				<div className="header-info">
					<p className="p-info">Browse and analyze your HPC job history.</p>
					<p className="p-info">
						Track resource usage, identify inefficiencies, and optimize future jobs.
					</p>
				</div>
			</div>
			<div className="w-full grid items-center justify-center card">
				<RecentUploads
					key={recentRefreshKey}
					limit={10}
					autoRefresh
					refreshInterval={30000}
				/>
			</div>
		</div>
	);
};

export default JobExplorerPage;
