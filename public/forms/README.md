# Form handlers (editable)

Each form on the site sends its data to one of these files. Edit them to connect the forms
to your own backend, CRM or email service. They are plain JavaScript, copied as-is to the
website (Vercel and the static/FTP export): change the file on the server and it works
immediately, no rebuild needed (the site loads them with a cache-busting query).

| File                          | Form                                   | Page                     |
|-------------------------------|----------------------------------------|--------------------------|
| `contact.js`                  | Contact form ("Form" block)            | Contatti                 |
| `job-application.js`          | Application for an open position       | Lavora con noi           |
| `spontaneous-application.js`  | Spontaneous application                | Lavora con noi           |
| `ai-chat.js`                  | Chat assistant: `submit` at "Ti lascio la mia email", optional `onBookCall` at "Prenoto una call" | wherever the "Chatbot" block is used |

## The contract

Every file registers an object on `window.InputIdeaForms`:

```js
window.InputIdeaForms = window.InputIdeaForms || {};
window.InputIdeaForms['contact'] = {
  async submit(data, helpers) {
    // send `data` somewhere, then return:
    //   1           -> "Form inviata con successo! Risponderemo a breve."  (form is cleared)
    //   0           -> "Errore lato server. Riprova tra qualche minuto"
    //   'any text'  -> that text is shown as is
    // ("1" / "0" as strings work too; a thrown error shows its message;
    //  anything else counts as 0)
  },
};
```

The message replaces the submit button for 4 seconds, then the button comes back.

`helpers.form` is the submitted `<form>` element. `helpers.toFormData(data)` builds a
`FormData` (files included) — use it for `multipart/form-data` uploads such as the CV.

The site already validates required fields and the privacy checkbox before calling `submit`,
and shows "Invio in corso…" while the promise is pending.
