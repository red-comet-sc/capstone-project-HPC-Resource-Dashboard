import React from "react";
import RBreadCrumb from "../components/reusables/RBreadCrumb";

const JobComparsionPage = () => {
	return (
		<div>
			<RBreadCrumb items={[{ name: "Home", path: "/" }, { name: "Job Compare Selector" }]} />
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
		</div>
	);
};

export default JobComparsionPage;
