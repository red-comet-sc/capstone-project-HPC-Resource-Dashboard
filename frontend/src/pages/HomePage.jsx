import React, { useEffect, useState } from "react";
// import FileUpload from "../components/FileUpload";
import FileUpload from "../components/fileUpload/FileUploadAll";
import RecentUploads from "../components/RecentUploads";
import JobDetailsPage from "../pages/JobDetailsPage";

const HomePage = () => {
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
				<FileUpload
					onUploadComplete={handleUploadComplete}
					onUploadError={handleUploadError}
				/>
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
