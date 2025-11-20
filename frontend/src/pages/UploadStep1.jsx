// frontend/src/pages/UploadStep1.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import FileUpload from "../components/fileUpload/FileUploadAll";

const UploadStep1 = () => {
	const navigate = useNavigate();

	// The FileUploadAll success callback will provide a response; read the job_id from it.
	const handleUploadSuccess = (resp) => {
		const jobId = resp?.jobId || resp?.jobResult?.job_id || resp?.jobResult?.id;
		if (jobId) {
			navigate(`/upload/next/${jobId}`);
		} else {
			// If you don't receive it, just leave a notification (but don't block it).
			// console.log("Upload payload (inspect shape):", resp);
			alert("Upload succeeded but no job_id returned. Please check backend response.");
		}
	};

	const handleUploadError = () => {};

	return (
		<div className="w-full">
			<div className="header-container" style={{ marginBottom: "20px" }}>
				<h1 className="header-text">Welcome to PBSPulse - your HPC job analyzer</h1>
				<div className="header-info">
					<p className="p-info">Drop your job files here or check out your history.</p>
					<p className="p-info">Let's see how we can optimize those resources!</p>
				</div>
			</div>
			<div className="card w-full flex flex-col items-center">
				<div className="flex flex-col gap-2" style={{ margin: "10px 10px" }}>
					<h2 className="text-2xl font-semibold">
						Step 1 · Upload Job Final Snapshot Log File
					</h2>
					<p className=" text-gray-600 mb-4">
						Upload the <strong>final snapshot</strong> text file of your job. Then click{" "}
						<span className="font-mono text-sm font-semibold">Parse Files</span> to
						continue.
					</p>
				</div>
				<div className="w-full max-w-6xl">
					<FileUpload
						// Request a minimal return value, only retrieve the job_id.
						preferReturnMinimal={true}
						nextButtonLabel="Next"
						onUploadComplete={handleUploadSuccess}
						onUploadError={handleUploadError}
					/>
				</div>
			</div>
		</div>
	);
};

export default UploadStep1;
