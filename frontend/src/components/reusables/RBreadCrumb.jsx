import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

const RBreadCrumb = ({ items = [] }) => {
	if (!items) {
		return null;
	}

	return (
		<div className="flex flex-col gap-3">
			<nav className="flex items-center gap-2 text-sm text-gray-300 ml-1">
				{items.map((item, index) => {
					const isLast = index === items.length - 1;

					return (
						<React.Fragment key={index}>
							{item.path && !isLast ? (
								<Link to={item.path} className="breadcrumb-nav-text">
									{item.name}
								</Link>
							) : (
								<span
									className={
										isLast
											? "text-[var(--color-text-light-gray)]"
											: "breadcrumb-nav-text"
									}
								>
									{item.name}
								</span>
							)}

							{!isLast && (
								<ChevronRight className="w-4 h-4 text-[var(--color-text-lighter-gray)]" />
							)}
						</React.Fragment>
					);
				})}
			</nav>
			<hr className="text-gray-300" />
		</div>
	);
};

export default RBreadCrumb;
