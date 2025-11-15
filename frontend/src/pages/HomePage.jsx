import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import FileUpload from "../components/FileUpload";
import FileUpload from "../components/fileUpload/FileUploadAll";
import RecentUploads from "../components/RecentUploads";
import JobDetailsPage from "../pages/JobDetailsPage";

const HomePage = () => {
	const navigate = useNavigate();
	const [recentRefreshKey, setRecentRefreshKey] = useState(0);
	const handleUploadComplete = () => {
		setRecentRefreshKey((k) => k + 1);
	};

	const handleUploadError = () => {
		setRecentRefreshKey((k) => k + 1);
	};
	return (
		<div className="flex flex-col gap-8 overflow-auto">
			<div className="header-container" style={{ marginTop: "40px" }}>
				<h1 className="header-text">Welcome to PBSPulse</h1>
				<div className="header-info">
					<p className="p-info">
						- Visualize job efficiency, track resource usage, and maximize your HPC
						potential !
					</p>
				</div>
			</div>

			<div className="flex flex-col gap-10 w-full items-center">
				{/* Upload Card */}
				<div className="card w-full max-w-6xl">
					<div className="flex items-center justify-between">
						<div className="text-left">
							<h3 className="text-xl font-semibold text-gray-900">Upload Files</h3>
							<p className="text-gray-600 mt-1">
								Upload your final snapshot file, then add any additional log files.
							</p>
						</div>
						<button className="btn btn-primary" onClick={() => navigate("/upload")}>
							Start Upload
						</button>
					</div>
				</div>

				{/* RecentUploads */}
				<div className="w-full flex flex-col items-center">
					<RecentUploads
						key={recentRefreshKey}
						limit={10}
						autoRefresh
						refreshInterval={30000}
					/>
				</div>
			</div>
		</div>
	);
};

export default HomePage;
