/* Browser layer: DOM, events and localStorage.
   Pure list logic lives in todo-core.js so it can be unit tested in Node.
   Tasks keep the original storage key and shape: "todos" ->
   [{ id, text, completed }], so lists saved by older versions load as-is. */
(function () {
  "use strict";

  const core = window.TodoCore;

  const taskForm = document.getElementById("todo-form");
  const taskInput = document.getElementById("task-input");
  const todosList = document.getElementById("todos-list");
  const itemsLeft = document.getElementById("items-left");
  const clearCompletedBtn = document.getElementById("clear-completed");
  const emptyState = document.getElementById("empty-state");
  const emptyStateMessage = document.getElementById("empty-state-message");
  const emptyStateHint = document.getElementById("empty-state-hint");
  const dateElement = document.getElementById("date");
  const statusElement = document.getElementById("status");
  const filterButtons = document.querySelectorAll(".filter");
  const statTotal = document.getElementById("stat-total");
  const statActive = document.getElementById("stat-active");
  const statDone = document.getElementById("stat-done");
  const progressBar = document.getElementById("progress-bar");
  const progressFill = document.getElementById("progress-fill");
  const progressValue = document.getElementById("progress-value");

  let todos = [];
  let currentFilter = "all";
  let editingId = null;
  let nextTodoId = 0;

  const ICONS = {
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>',
    remove:
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg>',
  };

  function announce(message) {
    statusElement.textContent = "";
    // Re-set on the next frame so repeated messages are announced again.
    requestAnimationFrame(() => {
      statusElement.textContent = message;
    });
  }

  function saveTodos() {
    try {
      localStorage.setItem(core.STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      // The app remains usable for this session if storage is unavailable.
      console.warn("Tasks could not be saved in this browser.", error);
      announce("Tasks could not be saved in this browser.");
    }
  }

  function loadTodos() {
    try {
      todos = core.parseStoredTodos(localStorage.getItem(core.STORAGE_KEY));
    } catch (error) {
      console.warn("Saved tasks could not be loaded. Starting with an empty list.", error);
      todos = [];
    }
  }

  function commit(nextTodos, message) {
    todos = nextTodos;
    saveTodos();
    renderTodos();
    if (message) announce(message);
  }

  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = core.normalizeText(taskInput.value);
    if (!text) {
      taskInput.focus();
      return;
    }
    // Timestamp plus counter avoids duplicate ids in quick submissions.
    commit(
      core.addTodo(todos, text, `${Date.now()}-${nextTodoId++}`),
      `Task added: ${text}`
    );
    taskInput.value = "";
    taskInput.focus();
  });

  clearCompletedBtn.addEventListener("click", () => {
    const removed = core.countTodos(todos).completed;
    if (!removed) return;
    editingId = null;
    commit(
      core.clearCompleted(todos),
      removed === 1 ? "1 completed task cleared." : `${removed} completed tasks cleared.`
    );
    taskInput.focus();
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveFilter(button.dataset.filter));
  });

  function setActiveFilter(filter) {
    if (!core.FILTERS.includes(filter)) return;
    currentFilter = filter;
    editingId = null;
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === filter;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    renderTodos();
  }

  function renderTodos() {
    const visibleTodos = core.filterTodos(todos, currentFilter);
    todosList.replaceChildren(...visibleTodos.map(renderTodo));
    updateCounters();
    updateEmptyState(visibleTodos.length);
  }

  function renderTodo(todo) {
    const item = document.createElement("li");
    item.classList.add("todo-item");
    if (todo.completed) item.classList.add("completed");
    item.dataset.id = String(todo.id);

    const checkboxContainer = document.createElement("label");
    checkboxContainer.classList.add("checkbox-container");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.classList.add("todo-checkbox");
    checkbox.checked = todo.completed;
    checkbox.setAttribute(
      "aria-label",
      todo.completed ? `Mark "${todo.text}" as active` : `Mark "${todo.text}" as completed`
    );
    checkbox.addEventListener("change", () => {
      commit(
        core.toggleTodo(todos, todo.id),
        todo.completed ? `Task reopened: ${todo.text}` : `Task completed: ${todo.text}`
      );
      focusCheckbox(todo.id);
    });

    const checkmark = document.createElement("span");
    checkmark.classList.add("checkmark");
    checkmark.setAttribute("aria-hidden", "true");
    checkboxContainer.append(checkbox, checkmark);
    item.appendChild(checkboxContainer);

    if (editingId === todo.id) {
      item.appendChild(renderEditForm(todo));
      return item;
    }

    const text = document.createElement("span");
    text.classList.add("todo-item-text");
    text.textContent = todo.text;
    // Double-click is a shortcut only; the edit button is the accessible path.
    text.addEventListener("dblclick", () => startEditing(todo.id));
    item.appendChild(text);

    const actions = document.createElement("div");
    actions.classList.add("todo-actions");

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.classList.add("icon-btn", "edit-btn");
    editButton.innerHTML = ICONS.edit;
    editButton.setAttribute("aria-label", `Edit "${todo.text}"`);
    editButton.title = `Edit "${todo.text}"`;
    editButton.addEventListener("click", () => startEditing(todo.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("icon-btn", "delete-btn");
    deleteButton.innerHTML = ICONS.remove;
    deleteButton.setAttribute("aria-label", `Delete "${todo.text}"`);
    deleteButton.title = `Delete "${todo.text}"`;
    deleteButton.addEventListener("click", () => {
      commit(core.deleteTodo(todos, todo.id), `Task deleted: ${todo.text}`);
      taskInput.focus();
    });

    actions.append(editButton, deleteButton);
    item.appendChild(actions);
    return item;
  }

  function renderEditForm(todo) {
    const form = document.createElement("form");
    form.classList.add("edit-form");

    const label = document.createElement("label");
    label.classList.add("visually-hidden");
    label.htmlFor = `edit-input-${todo.id}`;
    label.textContent = `Edit task: ${todo.text}`;

    const input = document.createElement("input");
    input.type = "text";
    input.id = `edit-input-${todo.id}`;
    input.classList.add("edit-input");
    input.value = todo.text;
    input.maxLength = core.MAX_TEXT_LENGTH;
    input.autocomplete = "off";
    input.enterkeyhint = "done";

    const save = document.createElement("button");
    save.type = "submit";
    save.classList.add("edit-save");
    save.textContent = "Save";

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.classList.add("edit-cancel");
    cancel.textContent = "Cancel";
    cancel.addEventListener("click", () => stopEditing(todo.id));

    form.append(label, input, save, cancel);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = core.normalizeText(input.value);
      if (!text) {
        input.focus();
        announce("A task cannot be empty.");
        return;
      }
      editingId = null;
      commit(core.editTodo(todos, todo.id, text), `Task updated: ${text}`);
      focusEditButton(todo.id);
    });
    form.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        stopEditing(todo.id);
      }
    });

    // Focus after the form is in the document, with the text selected.
    requestAnimationFrame(() => {
      input.focus();
      input.select();
    });
    return form;
  }

  function startEditing(id) {
    editingId = id;
    renderTodos();
  }

  function stopEditing(id) {
    editingId = null;
    renderTodos();
    focusEditButton(id);
  }

  function focusCheckbox(id) {
    const checkbox = todosList.querySelector(
      `[data-id="${CSS.escape(String(id))}"] .todo-checkbox`
    );
    if (checkbox) checkbox.focus();
    else taskInput.focus();
  }

  function focusEditButton(id) {
    const button = todosList.querySelector(
      `[data-id="${CSS.escape(String(id))}"] .edit-btn`
    );
    if (button) button.focus();
    else taskInput.focus();
  }

  function updateCounters() {
    const counts = core.countTodos(todos);
    statTotal.textContent = String(counts.total);
    statActive.textContent = String(counts.active);
    statDone.textContent = String(counts.completed);
    progressFill.style.width = `${counts.percent}%`;
    progressValue.textContent = `${counts.percent}%`;
    progressBar.setAttribute("aria-valuenow", String(counts.percent));
    progressBar.setAttribute(
      "aria-valuetext",
      `${counts.completed} of ${counts.total} tasks completed`
    );

    const filterCounts = {
      all: counts.total,
      active: counts.active,
      completed: counts.completed,
    };
    document.querySelectorAll(".filter-count").forEach((element) => {
      element.textContent = String(filterCounts[element.dataset.count] ?? 0);
    });

    itemsLeft.textContent =
      counts.active === 1 ? "1 item left" : `${counts.active} items left`;
    clearCompletedBtn.disabled = counts.completed === 0;
  }

  function updateEmptyState(visibleCount) {
    emptyState.classList.toggle("hidden", visibleCount > 0);
    const messages = {
      all: ["No tasks here yet.", "Write your first task above and press Enter."],
      active: ["No active tasks.", "Everything is done. Add a new task above."],
      completed: ["No completed tasks.", "Tick a task off and it will show up here."],
    };
    const [title, hint] = messages[currentFilter] || messages.all;
    emptyStateMessage.textContent = title;
    emptyStateHint.textContent = hint;
  }

  function setDate() {
    dateElement.textContent = new Date().toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  loadTodos();
  setDate();
  renderTodos();
})();
