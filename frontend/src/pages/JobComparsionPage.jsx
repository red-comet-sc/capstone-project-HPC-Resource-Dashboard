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
				<div className="header-text">Job Comparisons</div>
				<div className="header-info">
					<p className="p-info">
						Compare multiple jobs side by side to understand performance differences and
						identify optimization opportunities.
					</p>
					<p className="p-info">
						Select 2-4 jobs to compare their resource usage, efficiency, and costs.
					</p>
				</div>
			</div>
			{/* content */}
			<div className="w-full flex justify-center">
				<ResultSection />
			</div>
		</div>
	);
};

export default JobComparsionPage;
