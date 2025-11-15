import React from "react";

const ChartLegend = ({ colorScheme, efficiencyThreshold }) => {
	const LegendItem = ({ color, label }) => (
		<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
			<div
				style={{
					width: "12px",
					height: "12px",
					borderRadius: "50%",
					backgroundColor: color,
					border: "2px solid white",
					boxShadow: "0 0 0 1px #e2e8f0",
					flexShrink: 0,
				}}
			/>
			<span style={{ color: "var(--card-fg)", fontSize: "12px" }}>{label}</span>
		</div>
	);

	return (
		<div
			style={{
				position: "absolute",
				top: "10px",
				right: "10px",
				backgroundColor: "var(--card-bg)",
				padding: "12px 16px",
				borderRadius: "8px",
				border: "1px solid #e2e8f0",
				fontSize: "12px",
				boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
			}}
		>
			<div style={{ fontWeight: "600", marginBottom: "10px", color: "var(--card-fg)" }}>
				Legend
			</div>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<LegendItem color={colorScheme.allocated} label="Used" />
				<LegendItem color={colorScheme.requested} label="Requested" />
				{/* <LegendItem
					color={colorScheme.efficient}
					label={`Efficient (≥${efficiencyThreshold * 100}%)`}
				/>
				<LegendItem color={colorScheme.inefficient} label="Inefficient (<50%)" /> */}
			</div>
		</div>
	);
};
export default ChartLegend;
