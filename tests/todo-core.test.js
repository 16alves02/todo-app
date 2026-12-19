"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../todo-core.js");

const sample = () => [
  { id: "a", text: "Write README", completed: false },
  { id: "b", text: "Ship redesign", completed: true },
  { id: 3, text: "Numeric id from an older version", completed: false },
];

test("storage key and shape stay compatible with previous versions", () => {
  assert.equal(core.STORAGE_KEY, "todos");
  const stored = JSON.stringify(sample());
  assert.deepEqual(core.parseStoredTodos(stored), sample());
});

test("old saved data loads without losing tasks or extra fields", () => {
  const legacy = JSON.stringify([
    { id: 1718000000000, text: "Old numeric id", completed: true, note: "keep me" },
    { id: "x", text: "Missing completed flag" },
    "Plain string task",
    { text: "Missing id", completed: false },
    { id: "bad", text: "   ", completed: false },
    null,
    42,
  ]);
  const todos = core.parseStoredTodos(legacy);
  assert.equal(todos.length, 4);
  assert.equal(todos[0].note, "keep me");
  assert.equal(todos[0].completed, true);
  assert.equal(todos[1].completed, false);
  assert.equal(todos[2].text, "Plain string task");
  assert.ok(todos.every((todo) => todo.id !== undefined && todo.id !== null));
});

test("damaged or empty storage starts with an empty list", () => {
  assert.deepEqual(core.parseStoredTodos(null), []);
  assert.deepEqual(core.parseStoredTodos(""), []);
  assert.deepEqual(core.parseStoredTodos("not json"), []);
  assert.deepEqual(core.parseStoredTodos('{"not":"a list"}'), []);
});

test("duplicate ids are made unique so actions hit one task only", () => {
  const todos = core.sanitizeTodos([
    { id: "same", text: "One", completed: false },
    { id: "same", text: "Two", completed: false },
  ]);
  assert.notEqual(todos[0].id, todos[1].id);
  const toggled = core.toggleTodo(todos, todos[0].id);
  assert.equal(toggled[0].completed, true);
  assert.equal(toggled[1].completed, false);
});

test("add trims text, rejects blanks and caps length", () => {
  const todos = core.addTodo([], "  Buy milk  ", "1");
  assert.deepEqual(todos, [{ id: "1", text: "Buy milk", completed: false }]);
  assert.deepEqual(core.addTodo(todos, "   ", "2"), todos);
  const long = core.addTodo([], "x".repeat(200), "3");
  assert.equal(long[0].text.length, core.MAX_TEXT_LENGTH);
});

test("toggle, edit, delete and clear completed", () => {
  let todos = sample();
  todos = core.toggleTodo(todos, "a");
  assert.equal(todos[0].completed, true);

  todos = core.editTodo(todos, "b", "  Ship the redesign  ");
  assert.equal(todos[1].text, "Ship the redesign");
  assert.deepEqual(core.editTodo(todos, "b", "   "), todos);

  todos = core.deleteTodo(todos, 3);
  assert.equal(todos.length, 2);

  todos = core.clearCompleted(todos);
  assert.deepEqual(todos, []);
});

test("filters and counters agree with each other", () => {
  const todos = sample();
  assert.equal(core.filterTodos(todos, "all").length, 3);
  assert.equal(core.filterTodos(todos, "active").length, 2);
  assert.equal(core.filterTodos(todos, "completed").length, 1);
  assert.equal(core.filterTodos(todos, "unknown").length, 3);
  assert.deepEqual(core.countTodos(todos), {
    total: 3,
    active: 2,
    completed: 1,
    percent: 33,
  });
  assert.deepEqual(core.countTodos([]), {
    total: 0,
    active: 0,
    completed: 0,
    percent: 0,
  });
});

test("operations do not mutate the previous list", () => {
  const todos = sample();
  core.toggleTodo(todos, "a");
  core.editTodo(todos, "a", "Changed");
  core.deleteTodo(todos, "a");
  assert.deepEqual(todos, sample());
});

test("language resolution: query wins, then stored, then Portuguese", () => {
  assert.equal(core.resolveLang("", null), "pt");
  assert.equal(core.resolveLang("?lang=en", null), "en");
  assert.equal(core.resolveLang("?lang=pt", "en"), "pt");
  assert.equal(core.resolveLang("?lang=en-GB", null), "en");
  assert.equal(core.resolveLang("", "en"), "en");
  assert.equal(core.resolveLang("?lang=fr", "de"), "pt");
  assert.equal(core.LANG_STORAGE_KEY, "todo-app:lang:v1");
  assert.notEqual(core.LANG_STORAGE_KEY, core.STORAGE_KEY);
});
