import React, { useState } from "react";
import RecentUploads from "../components/RecentUploads";
import JobListingsTable from "../components/jobListingsTable/JobListingsTable";
import RBreadCrumb from "../components/reusables/RBreadCrumb";
import RTable from "../components/reusables/RTable";

const JobExplorerPage = () => {
	const [recentRefreshKey, setRecentRefreshKey] = useState(0);
	return (
		<div className="flex flex-col gap-4 justify-center min-w-3xl w-full overflow">
			{/* breadcrumb */}
			<RBreadCrumb items={[{ name: "Home", path: "/" }, { name: "Job Explorer" }]} />
			{/* header text */}
			<div className="header-container">
				<div className="header-text">Job Explorer</div>
				<div className="header-info">
					<p className="p-info">Browse and analyze your HPC job history.</p>
					<p className="p-info">
						Track resource usage, identify inefficiencies, and optimize future jobs.
					</p>
				</div>
			</div>
			{/* job listings table */}
			<div className="main-content">
				<JobListingsTable />
			</div>
		</div>
	);
};

export default JobExplorerPage;
