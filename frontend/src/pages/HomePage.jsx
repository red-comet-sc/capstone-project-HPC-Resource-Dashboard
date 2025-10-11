import React from "react";
import FileUpload from "../components/FileUpload";
import RecentUploads from "../components/RecentUploads";
import JobDetailsPage from "../components/JobDetailsPage";

const HomePage = () => {
	return (
		<div>
			<div className="header-container hidden">
				<h1 className="header-text">Welcome to PBSPulse - your HPC job analyzer</h1>
				<div className="header-info">
					<p className="p-info">Drop your job files here or check out your history.</p>
					<p className="p-info">Let's see how we can optimize those resources!</p>
				</div>
			</div>
			<div className="upload-page hidden">
				<div className="card file-upload-card">
					<FileUpload />
				</div>
				<div className="card recent-uploads-card">
					<RecentUploads />
				</div>
			</div>
			<div className="card job-details-page">
				<JobDetailsPage />
			</div>
		</div>
	);
};

export default HomePage;
