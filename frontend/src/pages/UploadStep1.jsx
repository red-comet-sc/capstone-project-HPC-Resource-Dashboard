// frontend/src/pages/UploadStep1.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import FileUpload from "../components/fileUpload/FileUploadAll";

const UploadStep1 = () => {
  const navigate = useNavigate();

  // The FileUploadAll success callback will provide a response; read the job_id from it.
  const handleUploadSuccess = (resp) => {
    const jobId =
    resp?.jobId ||
    resp?.jobResult?.job_id ||
    resp?.jobResult?.id;
    if (jobId) {
      navigate(`/upload/next/${jobId}`);
    } else {
      // If you don't receive it, just leave a notification (but don't block it).
      console.log("Upload payload (inspect shape):", resp);
      alert("Upload succeeded but no job_id returned. Please check backend response.");
    }
  };

  const handleUploadError = () => {
  };

  return (
    <div className="container">
      <div className="card">
        <h2 className="text-left text-2xl font-semibold mb-2">Step 1 · Upload Job Final Snapshot File</h2>
        <p className="text-left text-gray-600 mb-4">
          Upload the <strong>final snapshot</strong> text file for your job. Then click <em>Next</em> to continue.
        </p>
        <FileUpload
          // Request a minimal return value, only retrieve the job_id.
          preferReturnMinimal={true}
          nextButtonLabel="Next"
          onUploadComplete={handleUploadSuccess}
          onUploadError={handleUploadError}
        />
      </div>
    </div>
  );
};

export default UploadStep1;
