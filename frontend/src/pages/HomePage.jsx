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
			<div className="flex flex-col gap-6 overflow-auto">
				<div className="header-container">
					<h1 className="header-text">Welcome to PBSPulse - your HPC job analyzer</h1>
					<div className="header-info">
						<p className="p-info">Drop your job files here or check out your history.</p>
						<p className="p-info">Let's see how we can optimize those resources!</p>
					</div>
				</div>

			{/* Upload Card */}
			<div className="card file-upload-card">
				<div className="flex items-center justify-between">
					<div className="text-left">
						<h3 className="text-xl font-semibold text-gray-900">Upload Wizard</h3>
						<p className="text-gray-600 mt-1">Import your final snapshot first, then add extra outputs.</p>
					</div>
					<button className="btn btn-primary" onClick={() => navigate("/upload")}>
						Start Upload
					</button>
				</div>
			</div>
			
			{/* RecentUploads */}
			<div className="card grid grid-cols-1 items-center justify-center w-full">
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

export default HomePage;
