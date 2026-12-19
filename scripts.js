/* Browser layer: DOM, events and localStorage.
   Pure list logic lives in todo-core.js so it can be unit tested in Node.
   Tasks keep the original storage key and shape: "todos" ->
   [{ id, text, completed }], so lists saved by older versions load as-is.
   The language preference (PT by default, EN via toggle or ?lang=en)
   lives under its own key and never touches the task list. */
(function () {
  "use strict";

  const core = window.TodoCore;

  const STRINGS = {
    pt: {
      locale: "pt-PT",
      title: "As minhas tarefas | 16alves02",
      metaDescription:
        "Um gestor de tarefas pequeno, feito com HTML, CSS e JavaScript vanilla, na linguagem visual do portefólio de Leonardo Alves.",
      ogDescription:
        "Adiciona, edita, filtra e conclui tarefas. Guardado localmente no teu navegador, sem conta.",
      skipLink: "Saltar para a nova tarefa",
      projectLinksLabel: "Ligações do projeto",
      portfolioLink: "Portefólio",
      languageLabel: "Idioma",
      kicker: "Todo app / JS vanilla",
      headingHtml: 'As minhas<br />tarefas<span aria-hidden="true">.</span>',
      lede: "Um gestor de tarefas pequeno, sem framework e sem conta. As tuas tarefas ficam neste navegador, exatamente onde as deixaste.",
      countersLabel: "Contadores de tarefas",
      statTotal: "Total",
      statActive: "Ativas",
      statDone: "Concluídas",
      progressLabel: "Progresso",
      progressBarLabel: "Tarefas concluídas",
      panelLabel: "Gestor de tarefas",
      newTaskLabel: "Nova tarefa",
      placeholder: "O que tens para fazer?",
      addButton: "Adicionar",
      filtersLabel: "Filtrar tarefas",
      filterAll: "Todas",
      filterActive: "Ativas",
      filterCompleted: "Concluídas",
      clearCompleted: "Limpar concluídas",
      itemsLeft: (count) =>
        count === 1 ? "1 tarefa por fazer" : `${count} tarefas por fazer`,
      progressValueText: (completed, total) =>
        `${completed} de ${total} tarefas concluídas`,
      empty: {
        all: [
          "Ainda não há tarefas aqui.",
          "Escreve a primeira tarefa acima e carrega em Enter.",
        ],
        active: [
          "Sem tarefas ativas.",
          "Está tudo feito. Adiciona uma tarefa nova acima.",
        ],
        completed: [
          "Sem tarefas concluídas.",
          "Marca uma tarefa como feita e ela aparece aqui.",
        ],
      },
      markActive: (text) => `Marcar "${text}" como ativa`,
      markCompleted: (text) => `Marcar "${text}" como concluída`,
      editTask: (text) => `Editar "${text}"`,
      deleteTask: (text) => `Apagar "${text}"`,
      editLabel: (text) => `Editar tarefa: ${text}`,
      save: "Guardar",
      cancel: "Cancelar",
      taskAdded: (text) => `Tarefa adicionada: ${text}`,
      taskCompleted: (text) => `Tarefa concluída: ${text}`,
      taskReopened: (text) => `Tarefa reaberta: ${text}`,
      taskDeleted: (text) => `Tarefa apagada: ${text}`,
      taskUpdated: (text) => `Tarefa atualizada: ${text}`,
      clearedCompleted: (count) =>
        count === 1
          ? "1 tarefa concluída limpa."
          : `${count} tarefas concluídas limpas.`,
      taskCannotBeEmpty: "Uma tarefa não pode ficar vazia.",
      saveError: "Não foi possível guardar as tarefas neste navegador.",
      loadError: "Não foi possível carregar as tarefas guardadas. A começar com uma lista vazia.",
    },
    en: {
      locale: "en-GB",
      title: "Todo App | 16alves02",
      metaDescription:
        "A small task manager built with HTML, CSS and vanilla JavaScript, in the visual language of Leonardo Alves' portfolio.",
      ogDescription:
        "Add, edit, filter and complete tasks. Saved locally in your browser, no account needed.",
      skipLink: "Skip to new task",
      projectLinksLabel: "Project links",
      portfolioLink: "Portfolio",
      languageLabel: "Language",
      kicker: "Todo app / Vanilla JS",
      headingHtml: 'My<br />tasks<span aria-hidden="true">.</span>',
      lede: "A small task manager with no framework and no account. Your tasks stay in this browser, exactly where you left them.",
      countersLabel: "Task counters",
      statTotal: "Total",
      statActive: "Active",
      statDone: "Done",
      progressLabel: "Progress",
      progressBarLabel: "Completed tasks",
      panelLabel: "Task manager",
      newTaskLabel: "New task",
      placeholder: "What do you need to do?",
      addButton: "Add",
      filtersLabel: "Filter tasks",
      filterAll: "All",
      filterActive: "Active",
      filterCompleted: "Completed",
      clearCompleted: "Clear completed",
      itemsLeft: (count) =>
        count === 1 ? "1 item left" : `${count} items left`,
      progressValueText: (completed, total) =>
        `${completed} of ${total} tasks completed`,
      empty: {
        all: ["No tasks here yet.", "Write your first task above and press Enter."],
        active: ["No active tasks.", "Everything is done. Add a new task above."],
        completed: [
          "No completed tasks.",
          "Tick a task off and it will show up here.",
        ],
      },
      markActive: (text) => `Mark "${text}" as active`,
      markCompleted: (text) => `Mark "${text}" as completed`,
      editTask: (text) => `Edit "${text}"`,
      deleteTask: (text) => `Delete "${text}"`,
      editLabel: (text) => `Edit task: ${text}`,
      save: "Save",
      cancel: "Cancel",
      taskAdded: (text) => `Task added: ${text}`,
      taskCompleted: (text) => `Task completed: ${text}`,
      taskReopened: (text) => `Task reopened: ${text}`,
      taskDeleted: (text) => `Task deleted: ${text}`,
      taskUpdated: (text) => `Task updated: ${text}`,
      clearedCompleted: (count) =>
        count === 1
          ? "1 completed task cleared."
          : `${count} completed tasks cleared.`,
      taskCannotBeEmpty: "A task cannot be empty.",
      saveError: "Tasks could not be saved in this browser.",
      loadError: "Saved tasks could not be loaded. Starting with an empty list.",
    },
  };

  function storedLang() {
    try {
      return localStorage.getItem(core.LANG_STORAGE_KEY);
    } catch {
      return null;
    }
  }

  let lang = core.resolveLang(window.location.search, storedLang());
  let t = STRINGS[lang];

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
  const langButtons = document.querySelectorAll(".lang-toggle button");
  const pageTitle = document.getElementById("page-title");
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

  function setMeta(selector, content) {
    const element = document.querySelector(selector);
    if (element) element.setAttribute("content", content);
  }

  /* Applies the active language to every static string, the document
     lang/title/meta and the date, then re-renders the dynamic list.
     An edit in progress keeps its unsaved text across the switch. */
  function applyLanguage() {
    t = STRINGS[lang];
    document.documentElement.lang = t.locale;
    document.title = t.title;
    setMeta('meta[name="description"]', t.metaDescription);
    setMeta('meta[property="og:title"]', t.title);
    setMeta('meta[property="og:description"]', t.ogDescription);
    setMeta('meta[property="og:locale"]', lang === "en" ? "en_GB" : "pt_PT");
    setMeta('meta[name="twitter:title"]', t.title);
    setMeta('meta[name="twitter:description"]', t.ogDescription);

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = t[element.dataset.i18n];
      if (typeof value === "string") element.textContent = value;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      const value = t[element.dataset.i18nAria];
      if (typeof value === "string") element.setAttribute("aria-label", value);
    });
    pageTitle.innerHTML = t.headingHtml;
    taskInput.placeholder = t.placeholder;
    langButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
    setDate();
  }

  function setLanguage(nextLang, updateUrl) {
    if (!core.LANGS.includes(nextLang)) return;
    // Preserve an unsaved inline edit across the re-render.
    const editInput = todosList.querySelector(".edit-input");
    const draft = editInput ? editInput.value : null;

    lang = nextLang;
    try {
      localStorage.setItem(core.LANG_STORAGE_KEY, lang);
    } catch {
      // Language still applies for this session without persistence.
    }
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url);
    }
    applyLanguage();
    renderTodos();
    if (draft !== null) {
      const restored = todosList.querySelector(".edit-input");
      if (restored) restored.value = draft;
    }
  }

  langButtons.forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.lang, true));
  });

  function saveTodos() {
    try {
      localStorage.setItem(core.STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
      // The app remains usable for this session if storage is unavailable.
      console.warn(t.saveError, error);
      announce(t.saveError);
    }
  }

  function loadTodos() {
    try {
      todos = core.parseStoredTodos(localStorage.getItem(core.STORAGE_KEY));
    } catch (error) {
      console.warn(t.loadError, error);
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
      t.taskAdded(text)
    );
    taskInput.value = "";
    taskInput.focus();
  });

  clearCompletedBtn.addEventListener("click", () => {
    const removed = core.countTodos(todos).completed;
    if (!removed) return;
    editingId = null;
    commit(core.clearCompleted(todos), t.clearedCompleted(removed));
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
      todo.completed ? t.markActive(todo.text) : t.markCompleted(todo.text)
    );
    checkbox.addEventListener("change", () => {
      commit(
        core.toggleTodo(todos, todo.id),
        todo.completed ? t.taskReopened(todo.text) : t.taskCompleted(todo.text)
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
    editButton.setAttribute("aria-label", t.editTask(todo.text));
    editButton.title = t.editTask(todo.text);
    editButton.addEventListener("click", () => startEditing(todo.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("icon-btn", "delete-btn");
    deleteButton.innerHTML = ICONS.remove;
    deleteButton.setAttribute("aria-label", t.deleteTask(todo.text));
    deleteButton.title = t.deleteTask(todo.text);
    deleteButton.addEventListener("click", () => {
      commit(core.deleteTodo(todos, todo.id), t.taskDeleted(todo.text));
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
    label.textContent = t.editLabel(todo.text);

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
    save.textContent = t.save;

    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.classList.add("edit-cancel");
    cancel.textContent = t.cancel;
    cancel.addEventListener("click", () => stopEditing(todo.id));

    form.append(label, input, save, cancel);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = core.normalizeText(input.value);
      if (!text) {
        input.focus();
        announce(t.taskCannotBeEmpty);
        return;
      }
      editingId = null;
      commit(core.editTodo(todos, todo.id, text), t.taskUpdated(text));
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
      t.progressValueText(counts.completed, counts.total)
    );

    const filterCounts = {
      all: counts.total,
      active: counts.active,
      completed: counts.completed,
    };
    document.querySelectorAll(".filter-count").forEach((element) => {
      element.textContent = String(filterCounts[element.dataset.count] ?? 0);
    });

    itemsLeft.textContent = t.itemsLeft(counts.active);
    clearCompletedBtn.disabled = counts.completed === 0;
  }

  function updateEmptyState(visibleCount) {
    emptyState.classList.toggle("hidden", visibleCount > 0);
    const [title, hint] = t.empty[currentFilter] || t.empty.all;
    emptyStateMessage.textContent = title;
    emptyStateHint.textContent = hint;
  }

  function setDate() {
    dateElement.textContent = new Date().toLocaleDateString(t.locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  loadTodos();
  // Persist the resolved language (e.g. from ?lang=en) without
  // rewriting the URL on first load.
  setLanguage(lang, false);
})();
