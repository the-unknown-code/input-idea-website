/**
 * Contact form — "Form" block (page: Contatti)
 * ---------------------------------------------
 * Return 1 = success, 0 = server error, or a text to show (see README).
 * Write the code that sends the request in `submit`. See forms/README.md.
 *
 * data = {
 *   firstName: string,   // required
 *   lastName:  string,   // required
 *   phone:     string,   // required
 *   email:     string,   // required
 *   message:   string,   // required
 *   privacy:   true,     // always true (required checkbox)
 *   marketing: boolean,  // marketing consent
 *   page:      string,   // page path, e.g. "/contatti"
 * }
 */
window.InputIdeaForms = window.InputIdeaForms || {};

window.InputIdeaForms['contact'] = {
	async submit(data, helpers) {
		// ---- EXAMPLE: send JSON to your endpoint --------------------------------
		// const res = await fetch('https://example.com/api/contact', {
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
