// Returns a short-lived download URL for the zip produced by a finished export (?run=<runId>).
export default defineEventHandler(async (event) => {
	requireExportAuth(event);

	const runId = Number(getQuery(event).run);
	if (!Number.isInteger(runId) || runId <= 0) {
		throw createError({ statusCode: 400, statusMessage: 'Invalid run' });
	}

	const { artifacts } = await githubApi<{ artifacts: any[] }>(`/actions/runs/${runId}/artifacts`);
	const artifact = artifacts.find(a => !a.expired);
	if (!artifact) throw createError({ statusCode: 404, statusMessage: 'Zip not found or expired' });

	return {
		url: await githubArtifactUrl(artifact.id),
		name: `${artifact.name}.zip`,
		size: artifact.size_in_bytes as number,
	};
});
