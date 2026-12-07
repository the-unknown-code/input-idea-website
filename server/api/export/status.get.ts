// Progress of an export started by /api/export/start (?id=<exportId>).
type Step = { name: string; status: string; conclusion: string | null };

const HIDDEN_STEPS = /^(Set up job|Complete job|Post )/;

export default defineEventHandler(async (event) => {
	requireExportAuth(event);

	const { id } = getQuery(event);
	if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) {
		throw createError({ statusCode: 400, statusMessage: 'Invalid id' });
	}

	const { workflow_runs: runs } = await githubApi<{ workflow_runs: any[] }>(
		`/actions/workflows/${EXPORT_WORKFLOW}/runs?event=workflow_dispatch&per_page=30`
	);
	const run = runs.find(r => r.display_title === `Static export ${id}`);
	if (!run) return { state: 'queued', steps: [] as Step[], warnings: [] as string[] };

	const { jobs } = await githubApi<{ jobs: any[] }>(`/actions/runs/${run.id}/jobs`);
	const job = jobs[0];
	const steps: Step[] = (job?.steps ?? [])
		.filter((s: Step) => !HIDDEN_STEPS.test(s.name))
		.map((s: Step) => ({ name: s.name, status: s.status, conclusion: s.conclusion }));

	const done = run.status === 'completed';
	let warnings: string[] = [];
	if (done && job) {
		const annotations = await githubApi<any[]>(`/check-runs/${job.id}/annotations`).catch(() => []);
		warnings = annotations.filter(a => a.title === 'Missing page').map(a => a.message);
	}

	return {
		state: done ? (run.conclusion === 'success' ? 'success' : 'failed') : 'running',
		runId: run.id as number,
		startedAt: run.run_started_at as string,
		steps,
		warnings,
	};
});
