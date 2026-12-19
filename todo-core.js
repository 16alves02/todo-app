/* Pure task logic, shared by the browser app and the Node test suite.
   Storage format is unchanged from previous versions: an array of
   { id, text, completed } objects saved under the "todos" key. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.TodoCore = api;
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const STORAGE_KEY = "todos";
  /* Language preference lives under its own key: the task list under
     "todos" is never touched by switching language. */
  const LANG_STORAGE_KEY = "todo-app:lang:v1";
  const LANGS = ["pt", "en"];

  function normalizeLang(value) {
    if (typeof value !== "string") return null;
    const lower = value.trim().toLowerCase();
    if (lower === "en" || lower.startsWith("en-") || lower.startsWith("en_")) return "en";
    if (lower === "pt" || lower.startsWith("pt-") || lower.startsWith("pt_")) return "pt";
    return null;
  }

  /* ?lang=en|pt wins, then the stored preference, then Portuguese. */
  function resolveLang(search, stored) {
    let fromUrl = null;
    try {
      fromUrl = normalizeLang(new URLSearchParams(search || "").get("lang"));
    } catch {
      fromUrl = null;
    }
    return fromUrl || normalizeLang(stored) || "pt";
  }
  const MAX_TEXT_LENGTH = 120;
  const FILTERS = ["all", "active", "completed"];

  function normalizeText(value) {
    return typeof value === "string" ? value.trim().slice(0, MAX_TEXT_LENGTH) : "";
  }

  /* Accept every shape previous versions could have written (numeric or
     string ids, boolean completed) plus older/partial entries, without
     dropping a task that still has readable text. Extra fields on an
     entry are preserved so a migration never loses data. */
  function sanitizeTodos(parsed) {
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    const todos = [];

    parsed.forEach((entry, index) => {
      let todo = null;
      if (typeof entry === "string") {
        todo = { id: `legacy-${index}`, text: entry, completed: false };
      } else if (entry && typeof entry === "object" && typeof entry.text === "string") {
        todo = {
          ...entry,
          id:
            typeof entry.id === "number" || typeof entry.id === "string"
              ? entry.id
              : `legacy-${index}`,
          text: entry.text,
          completed: entry.completed === true,
        };
      }
      if (!todo || !todo.text.trim()) return;
      // Duplicate ids would make toggle/edit/delete hit several tasks.
      let id = todo.id;
      let suffix = 2;
      while (seen.has(String(id))) id = `${todo.id}-${suffix++}`;
      seen.add(String(id));
      todos.push({ ...todo, id });
    });

    return todos;
  }

  function parseStoredTodos(raw) {
    if (!raw) return [];
    try {
      return sanitizeTodos(JSON.parse(raw));
    } catch {
      return [];
    }
  }

  function createTodo(text, id) {
    const clean = normalizeText(text);
    if (!clean) return null;
    return { id, text: clean, completed: false };
  }

  function addTodo(todos, text, id) {
    const todo = createTodo(text, id);
    return todo ? [...todos, todo] : todos;
  }

  function toggleTodo(todos, id) {
    return todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
  }

  function editTodo(todos, id, text) {
    const clean = normalizeText(text);
    if (!clean) return todos;
    return todos.map((todo) => (todo.id === id ? { ...todo, text: clean } : todo));
  }

  function deleteTodo(todos, id) {
    return todos.filter((todo) => todo.id !== id);
  }

  function clearCompleted(todos) {
    return todos.filter((todo) => !todo.completed);
  }

  function filterTodos(todos, filter) {
    if (filter === "active") return todos.filter((todo) => !todo.completed);
    if (filter === "completed") return todos.filter((todo) => todo.completed);
    return todos;
  }

  function countTodos(todos) {
    const completed = todos.filter((todo) => todo.completed).length;
    return {
      total: todos.length,
      active: todos.length - completed,
      completed,
      percent: todos.length ? Math.round((completed / todos.length) * 100) : 0,
    };
  }

  return {
    STORAGE_KEY,
    LANG_STORAGE_KEY,
    LANGS,
    resolveLang,
    MAX_TEXT_LENGTH,
    FILTERS,
    normalizeText,
    sanitizeTodos,
    parseStoredTodos,
    createTodo,
    addTodo,
    toggleTodo,
    editTodo,
    deleteTodo,
    clearCompleted,
    filterTodos,
    countTodos,
  };
});
