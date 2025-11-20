export const createCPURvAData = (RvAData) => {
	if (!Array.isArray(RvAData)) {
		// console.error("createCPURvAData: RvAData is not an array");
		return [];
	}

	return RvAData.map((item) => ({
		jobId: item.job_id ?? "unknown",
		jobName: item.name ?? "unknown",
		requested: item?.allocated?.ncpus ?? 0,
		requested_formatted: item?.allocated?.ncpus ?? 0,
		allocated: item?.usage?.ncpus ?? 0,
		allocated_formatted: item?.usage?.ncpus ?? 0,
	}));
};

export const createGPURvAData = (RvAData) => {
	if (!Array.isArray(RvAData)) {
		// console.error("createGPURvAData: RvAData is not an array");
		return [];
	}

	return RvAData.map((item) => ({
		jobId: item.job_id ?? "unknown",
		jobName: item.name ?? "unknown",
		requested: item?.allocated?.ngpus ?? 0,
		requested_formatted: item?.allocated?.ngpus ?? 0,
		allocated: item?.usage?.gpu_percent / 100 ?? 0,
		allocated_formatted: item?.usage?.gpu_percent / 100 ?? 0,
	}));
};

export const createMemoryRvAData = (RvAData) => {
	if (!Array.isArray(RvAData)) {
		// console.error("createMemoryRvAData: RvAData is not an array");
		return [];
	}

	return RvAData.map((item) => ({
		jobId: item.job_id ?? "unknown",
		jobName: item.name ?? "unknown",
		requested: item?.allocated?.mem_bytes ?? 0,
		requested_formatted: item?.allocated?.mem_formatted ?? "Fake GB",
		allocated: item?.usage?.mem_bytes ?? 0,
		allocated_formatted: item?.usage?.mem_formatted ?? "Fake KB",
	}));
};

export const createWalltimeRvAData = (RvAData) => {
	if (!Array.isArray(RvAData)) {
		// console.error("createWalltimeRvAData: RvAData is not an array");
		return [];
	}

	return RvAData.map((item) => ({
		jobId: item.job_id ?? "unknown",
		jobName: item.name ?? "unknown",
		requested: item?.allocated?.walltime_seconds ?? 0,
		requested_formatted: item?.allocated?.walltime_formatted ?? "Fake h",
		allocated: item?.usage?.walltime_seconds ?? 0,
		allocated_formatted: item?.usage?.walltime_formatted ?? "Fake h/m",
	}));
};

export const createStorageRvAData = (RvAData) => {
	if (!Array.isArray(RvAData)) {
		// console.error("createStorageRvAData: RvAData is not an array");
		return [];
	}

	return RvAData.map((item) => ({
		jobId: item.job_id ?? "unknown",
		jobName: item.name ?? "unknown",
		requested: item?.allocated?.jobfs_bytes ?? 0,
		requested_formatted: item?.allocated?.jobfs_formatted ?? "Fake GB",
		allocated: item?.usage?.jobfs_bytes ?? 0,
		allocated_formatted: item?.usage?.jobfs_formatted ?? "Fake KB",
	}));
};
