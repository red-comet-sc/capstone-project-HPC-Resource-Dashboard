import React from "react";
import RBreadCrumb from "../components/reusables/RBreadCrumb";
import ResultSection from "../components/jobComparePage/ResultSection";

const JobComparsionPage = () => {
	return (
		<div className="flex flex-col gap-4 justify-center w-full overflow">
			<RBreadCrumb
				items={[
					{ name: "Home", path: "/" },
					{ name: "Job Explorer", path: "/job-explorer" },
					{ name: "Compare Result" },
				]}
			/>
			<div className="header-container">
				<div className="header-text">Job Comparison</div>
				<div className="header-info">
					<p className="p-info">
						Compare jobs side-by-side to identify performance differences and
						optimization opportunities.
					</p>
				</div>
			</div>
			{/* content */}
			<div className="w-full flex justify-center" style={{ marginTop: "20px" }}>
				<ResultSection />
			</div>
		</div>
	);
};

export default JobComparsionPage;
