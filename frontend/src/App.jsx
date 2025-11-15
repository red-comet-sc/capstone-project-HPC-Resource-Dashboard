// frontend/src/App.jsx
import { useState } from "react";
import reactLogo from "./assets/react.svg";
import viteLogo from "/vite.svg";
import "./App.css";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import ExportPage from "./pages/ExportPage";
import HeatmapsPage from "./pages/HeatmapsPage";
import JobComparsionPage from "./pages/JobComparsionPage";
import JobExplorerPage from "./pages/JobExplorerPage";
import SettingsPage from "./pages/SettingsPage";
import HomePage from "./pages/HomePage";
import Navbar from "./components/Navbar";
import JobDetailsPage from "./pages/JobDetailsPage";
import FileUpload from "./components/fileUpload/FileUploadAll";
import UploadStep1 from "./pages/UploadStep1";
import UploadStep2 from "./pages/UploadStep2";
import { ThemeProvider } from "./context/ThemeContext";

function App() {
	return (
		<ThemeProvider>
			<BrowserRouter>
				<div className="app flex h-full w-screen">
					{/* persistent */}
					<Navbar />

					{/* changing content */}
					<div className="content flex-1 overflow-auto">
						<Routes>
							<Route path="/" element={<HomePage />} />
							<Route path="/upload" element={<UploadStep1 />} />
							<Route path="/upload/next/:jobId" element={<UploadStep2 />} />
							<Route path="/export" element={<ExportPage />} />
							<Route path="/heatmaps" element={<HeatmapsPage />} />
							<Route
								path="/jobs/compare/:jobId1/:jobId2"
								element={<JobComparsionPage />}
							/>
							{/* <Route path="/job-comparison" element={<JobComparsionPage />} /> */}
							<Route path="/job-explorer" element={<JobExplorerPage />} />
							<Route path="/jobs" element={<JobExplorerPage />} />
							<Route path="/settings" element={<SettingsPage />} />
							<Route path="/job-explorer/:id" element={<JobDetailsPage />} />
							{/* safety guard */}
							<Route path="*" element={<Navigate to="/" replace />} />
						</Routes>
					</div>
				</div>
			</BrowserRouter>
		</ThemeProvider>
	);
}

export default App;
