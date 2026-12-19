# Todo App

A browser-based task manager built with HTML, CSS and vanilla JavaScript. No framework, no build step and no account: tasks are saved in the browser with `localStorage`.

**[Open the live demo](https://todo-app-16alves02.vercel.app)** · [Português](README.pt-PT.md)

![Desktop view](https://todo-app-16alves02.vercel.app/screenshot-desktop.png)

![Desktop view in English](https://todo-app-16alves02.vercel.app/screenshot-desktop-en.png)

The interface follows the visual language of [my portfolio](https://16alves02.pages.dev/): cream paper (`#F5F3ED` / `#FDFDF1`), near-black ink (`#191919`), an orange signal (`#FF6B00`, with `#C64B1B` for text contrast), warm greys, mono labels and expressive uppercase typography. System fonts only, so the page makes no external requests.

## Features

- Add tasks using the button or the Enter key.
- Edit a task inline (edit button or double-click), save with Enter, cancel with Escape.
- Mark tasks as completed or active again.
- Filter tasks by all, active or completed, with a counter on each filter.
- See total / active / done counters and a completion progress bar.
- Delete individual tasks or clear all completed tasks.
- Save tasks in the browser using `localStorage`, in the same format as previous versions, so existing lists load unchanged.
- Empty states for each filter, with a hint on what to do next.
- Keyboard navigation with visible focus, accessible labels, `aria-pressed` filters and screen-reader announcements for add, edit, complete, delete and clear actions.
- Responsive layout for desktop and mobile, with reduced-motion support.
- Custom 404 page in the same visual language.
- Portuguese and English interface (PT/EN toggle, `?lang=en` / `?lang=pt`, preference saved in `localStorage` under its own key; Portuguese by default). Filters, counters, inline editing, empty states and the date all follow the active language, and the task list is never touched by switching.

## Built with

| Technology | Purpose |
| --- | --- |
| HTML | Page structure and semantic elements |
| CSS | Editorial layout, responsive behaviour and focus states |
| JavaScript | Events, DOM updates and application state (`scripts.js`) |
| Pure logic module | Filtering, counters, editing and storage sanitising (`todo-core.js`), shared with the tests |
| `localStorage` | Saving tasks between visits in the same browser |
| Inline SVG | Interface icons, with no icon-font or CDN dependency |

## How it works

Tasks are stored in a JavaScript array. When the list changes, the app saves the updated array to `localStorage` under the `todos` key, as a list of `{ id, text, completed }` objects, and renders the visible, filtered list. That key and shape are unchanged from earlier versions: lists saved before this redesign, including numeric ids, load without migration or data loss. Damaged or partial entries are sanitised on load instead of breaking the app.

```text
User action
    |
    v
Update the task array (todo-core.js)
    |
    +----> Save to localStorage
    |
    v
Render the filtered list (scripts.js)
```

Saved tasks belong to the browser and device where they were created. The app has no backend, user accounts or cross-device synchronisation.

## Run locally

No installation or build step is required to use the app.

```bash
git clone https://github.com/16alves02/todo-app.git
cd todo-app
```

Open `index.html` in a modern browser, or serve the folder with any static file server.

## Tests and quality checks

The pure logic in `todo-core.js` has a unit test suite using the Node.js built-in test runner. No dependencies to install:

```bash
npm test        # unit tests for the task logic
npm run check   # syntax check for both scripts, then the tests
```

The tests cover storage compatibility with previous versions, loading old or damaged saved data without losing tasks, duplicate-id handling, add / toggle / edit / delete / clear completed, filters, counters and language resolution (`?lang` over stored preference over Portuguese).

GitHub Actions also runs on pushes and pull requests to `main`, checking JavaScript syntax and local asset references. The unit tests currently run locally with `npm test`; adding them to the workflow is pending. Browser interaction (keyboard flow, focus, responsive layout) is verified manually and with a headless browser during development; there is no automated end-to-end suite in the repository yet.

## Manual testing checklist

- Add a task using the Add button and by pressing Enter.
- Try adding a blank task or one containing only spaces.
- Edit a task, save with Enter, then edit again and cancel with Escape.
- Mark a task as completed, then mark it active again.
- Confirm that the All, Active and Completed filters and their counters agree.
- Delete a task and clear completed tasks; check the button disables when nothing is completed.
- Refresh the page and confirm that saved tasks are restored.
- Navigate the input, filters and task actions using only the keyboard.
- Check the layout at a narrow screen width.
- If possible, test with browser storage cleared or unavailable.

## What this project demonstrates

DOM manipulation, event handling, arrays and immutable list updates, filtering, conditional rendering, browser storage with backwards-compatible data handling, separating pure logic from the DOM layer so it can be unit tested, and accessibility basics: labels, focus management, live regions and contrast.

## Known limitations

- Tasks are stored only in the browser where they were created.
- There is no authentication, backend, cross-device synchronisation or automated end-to-end test suite.
- Task IDs combine the current timestamp with an incrementing counter. This is sufficient for a small project, but is not a general-purpose ID system.

## Suggested repository description

> Task manager in HTML, CSS and vanilla JavaScript, in my portfolio's visual language. Add, edit, filter and complete tasks, saved in localStorage. No framework, no build step.

## Author

Leonardo Alves · [@16alves02](https://github.com/16alves02) · [Portfolio](https://16alves02.pages.dev/)

See [LICENSE](LICENSE) for the terms under which this source code may be used.
