import React, { useState } from "react";
import FileUpload from "../components/FileUpload";
import RecentUploads from "../components/RecentUploads";
import JobDetailsPage from "../pages/JobDetailsPage";

const HomePage = () => {
	const [showJobDetails, setShowJobDetails] = useState(true);

	return (
		<div>
			{!showJobDetails && (
				<>
					<div className="header-container">
						<h1 className="header-text">Welcome to PBSPulse - your HPC job analyzer</h1>
						<div className="header-info">
							<p className="p-info">
								Drop your job files here or check out your history.
							</p>
							<p className="p-info">Let's see how we can optimize those resources!</p>
						</div>
					</div>
					<div className="upload-page">
						<div className="card file-upload-card">
							<FileUpload />
						</div>
						<div className="card recent-uploads-card">
							<RecentUploads />
						</div>
					</div>
				</>
			)}

			{showJobDetails && (
				<div className="job-details-page">
					<JobDetailsPage />
				</div>
			)}
		</div>
	);
};

export default HomePage;
