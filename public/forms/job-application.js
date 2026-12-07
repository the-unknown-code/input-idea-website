/**
 * Application for an open position (page: Lavora con noi)
 * --------------------------------------------------------
 * Return 1 = success, 0 = server error, or a text to show (see README).
 * Write the code that sends the application in `submit`. See forms/README.md.
 *
 * data = {
 *   position:   string,      // title of the open position
 *   firstName:  string,      // required
 *   lastName:   string,      // required
 *   email:      string,      // required
 *   phone:      string,      // required
 *   curriculum: File | null, // CV (.pdf, .doc, .docx), optional
 *   privacy:    true,        // always true (required checkbox)
 *   marketing:  boolean,     // marketing consent
 *   page:       string,      // page path
 * }
 */
window.InputIdeaForms = window.InputIdeaForms || {};

window.InputIdeaForms['job-application'] = {
	async submit(data, helpers) {
		// ---- EXAMPLE: multipart upload (includes the CV file) -------------------
		// const res = await fetch('https://example.com/api/applications', {
		// 	method: 'POST',
		// 	body: helpers.toFormData(data), // don't set Content-Type: the browser does
		// });
		// // your endpoint answers 1 (ok), 0 (error) or a message to show:
		// return (await res.text()).trim();
		// -------------------------------------------------------------------------

		// remove this line once the code above is in place (a text is shown as is)
		return 'Il modulo non è ancora attivo. Scrivici a info@inputidea.it';
	},
};
