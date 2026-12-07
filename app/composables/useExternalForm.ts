/**
 * useExternalForm('contact')
 * --------------------------
 * Connects a site form to an external, editable script: /forms/<name>.js (folder public/forms).
 * That script registers a handler the client writes themselves:
 *
 *   window.InputIdeaForms = window.InputIdeaForms || {};
 *   window.InputIdeaForms.contact = {
 *     async submit(data, helpers) { ... send data ... }   // throw an Error to show a message
 *   };
 *
 * The script is loaded with a cache-busting query, so edits on the server show up right away
 * (no rebuild needed: the files are copied as-is to Vercel and to the static/FTP export).
 *
 * What submit() returns decides the feedback, shown in place of the button for a few seconds:
 *   1 (or "1")      -> "Form inviata con successo! Risponderemo a breve."  (fields are cleared)
 *   0 (or "0")      -> "Errore lato server. Riprova tra qualche minuto"
 *   any other text  -> that text, as is
 * A thrown error shows its message; anything else counts as 0.
 */

export type ExternalFormStatus = 'idle' | 'sending' | 'success' | 'error' | 'message';

export const FORM_SUCCESS_MESSAGE = 'Form inviata con successo! Risponderemo a breve.';
export const FORM_ERROR_MESSAGE = 'Errore lato server. Riprova tra qualche minuto';
/** how long the feedback replaces the button */
export const FORM_FEEDBACK_MS = 4000;

export type ExternalFormHelpers = {
	/** the <form> element that was submitted */
	form: HTMLFormElement | null;
	/** builds a FormData from the data object (files included), handy for uploads */
	toFormData: (data: Record<string, unknown>) => FormData;
};

type Handler = {
	submit: (data: Record<string, unknown>, helpers: ExternalFormHelpers) => unknown;
	[key: string]: unknown;
};

const loading: Record<string, Promise<void>> = {};

const toFormData = (data: Record<string, unknown>) => {
	const fd = new FormData();
	Object.entries(data).forEach(([key, value]) => {
		if (value === undefined || value === null) return;
		if (value instanceof Blob) fd.append(key, value);
		else if (typeof value === 'object') fd.append(key, JSON.stringify(value));
		else fd.append(key, String(value));
	});
	return fd;
};

export const loadFormScript = (name: string): Promise<void> => {
	if (import.meta.server) return Promise.resolve();
	if (!loading[name]) {
		loading[name] = new Promise<void>((resolve) => {
			const script = document.createElement('script');
			const base = useRuntimeConfig().app.baseURL || '/';
			script.src = `${base}forms/${name}.js?t=${Date.now()}`;
			script.async = true;
			script.onload = () => resolve();
			script.onerror = () => {
				console.warn(`[forms] /forms/${name}.js could not be loaded`);
				delete loading[name]; // allow a retry on the next submit
				resolve();
			};
			document.head.appendChild(script);
		});
	}
	return loading[name];
};

export const getFormHandler = (name: string): Handler | undefined =>
	(window as any).InputIdeaForms?.[name];

export const useExternalForm = (name: string) => {
	const status = ref<ExternalFormStatus>('idle');
	const message = ref('');
	/** true while the feedback message is shown instead of the button */
	const showFeedback = computed(() => ['success', 'error', 'message'].includes(status.value));
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMounted(() => loadFormScript(name)); // preload, so submitting is instant
	onBeforeUnmount(() => clearTimeout(timer));

	const reset = () => {
		clearTimeout(timer);
		status.value = 'idle';
		message.value = '';
	};

	const show = (next: ExternalFormStatus, text: string) => {
		status.value = next;
		message.value = text;
		clearTimeout(timer);
		timer = setTimeout(reset, FORM_FEEDBACK_MS); // then the button comes back
	};

	/** resolves true only when the handler returned 1 */
	const submit = async (data: Record<string, unknown>, form: HTMLFormElement | null = null) => {
		if (status.value === 'sending') return false;
		clearTimeout(timer);
		status.value = 'sending';
		message.value = '';
		try {
			await loadFormScript(name);
			const handler = getFormHandler(name);
			if (typeof handler?.submit !== 'function') {
				show('message', 'Il modulo non è ancora configurato. Riprova più tardi.');
				return false;
			}
			const result: unknown = await handler.submit(data, { form, toFormData });
			const value = typeof result === 'string' ? result.trim() : result;
			if (value === 1 || value === '1') {
				show('success', FORM_SUCCESS_MESSAGE);
				return true;
			}
			if (typeof value === 'string' && value !== '0' && value !== '') {
				show('message', value);
				return false;
			}
			show('error', FORM_ERROR_MESSAGE); // 0, "0" or anything unexpected
			return false;
		} catch (e: any) {
			console.error(`[forms:${name}]`, e);
			show('error', e?.message || FORM_ERROR_MESSAGE);
			return false;
		}
	};

	return { status, message, showFeedback, submit, reset };
};
