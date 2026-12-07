/**
 * Chat assistant — "Chatbot" block
 * ---------------------------------
 * Return 1 = success, 0 = server error, or a text to show (see README).
 * `submit` runs at the "Ti lascio la mia email" step, after the visitor answered the questions.
 * See forms/README.md.
 *
 * data = {
 *   topic:      string, // 'brand' | 'sales' | 'website' | 'gdpr' | 'other'
 *   topicLabel: string, // first answer as shown, e.g. "Voglio realizzare un nuovo sito web"
 *   detail:     string, // second answer as shown, e.g. "E-commerce" ('' for 'other')
 *   message:    string, // free text (only when topic is 'other')
 *   firstName:  string, // required
 *   lastName:   string, // required
 *   email:      string, // required (business email)
 *   page:       string, // page path
 * }
 */
window.InputIdeaForms = window.InputIdeaForms || {};

window.InputIdeaForms['ai-chat'] = {
	// link opened by "Prenoto una call" (leave empty to use the site default)
	bookCallUrl: '',

	/**
	 * Optional: runs when the visitor clicks "Prenoto una call" (the booking page opens anyway).
	 * Use it to save the answers / the free message of visitors who book a call
	 * instead of leaving their email. No name/email here: the visitor hasn't typed them.
	 *
	 * data = { topic, topicLabel, detail, message, page }   (same meaning as in submit)
	 */
	async onBookCall(data) {
		// ---- EXAMPLE ------------------------------------------------------------
		// await fetch('https://example.com/api/leads', {
		// 	method: 'POST',
		// 	headers: { 'Content-Type': 'application/json' },
		// 	body: JSON.stringify({ ...data, type: 'book-call' }),
		// 	keepalive: true, // still sent if the visitor leaves the page
		// });
		// -------------------------------------------------------------------------
	},
	async submit(data, helpers) {
		// ---- EXAMPLE: send JSON to your endpoint --------------------------------
		// const res = await fetch('https://example.com/api/leads', {
		// 	method: 'POST',
		// 	headers: { 'Content-Type': 'application/json' },
		// 	body: JSON.stringify(data),
		// });
		// // your endpoint answers 1 (ok), 0 (error) or a message to show:
		// return (await res.text()).trim();
		// -------------------------------------------------------------------------

		// remove this line once the code above is in place (a text is shown as is)
		return 'Il modulo non è ancora attivo. Scrivici a info@inputidea.it';
	},
};
