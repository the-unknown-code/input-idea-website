// Branch to export: EXPORT_GIT_REF if set, else the branch this Vercel deployment was built
// from (so the restore-working deployment exports restore-working), else main.
const exportRef = () => process.env.EXPORT_GIT_REF || process.env.VERCEL_GIT_COMMIT_REF || 'main';

// Starts a new static export (GitHub Actions workflow). Returns an id to poll /api/export/status.
export default defineEventHandler(async (event) => {
	requireExportAuth(event);

	const exportId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
	await githubApi(`/actions/workflows/${EXPORT_WORKFLOW}/dispatches`, {
		method: 'POST',
		body: { ref: exportRef(), inputs: { export_id: exportId } },
	});

	return { exportId };
});
