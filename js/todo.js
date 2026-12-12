// ToDo リスト（登録・更新・削除）。データはブラウザの localStorage に保存する
document.addEventListener("DOMContentLoaded", () => {
  const root = document.querySelector(".todo");
  if (!root) return;

  const KEY   = "gt-todo-v1";
  const form  = root.querySelector(".todo__form");
  const input = root.querySelector(".todo__input");
  const list  = root.querySelector(".todo__list");
  const empty = root.querySelector(".todo__empty");
  const count = root.querySelector(".todo__count");

  let todos = load();
  let editingId = null;   // 編集中の ToDo の id

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(data) ? data.filter((t) => t && typeof t.text === "string") : [];
    } catch {
      return [];
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(todos)); }
    catch { alert("保存できませんでした。ブラウザの設定を確認してください。"); }
  }
  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  // ボタンを作る（利用者の入力は textContent でのみ表示する）
  function button(label, action, extra = "", ariaLabel = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "todo__btn " + extra;
    b.dataset.action = action;
    b.textContent = label;
    if (ariaLabel) b.setAttribute("aria-label", ariaLabel);
    return b;
  }

  function render() {
    list.replaceChildren();
    for (const t of todos) {
      const li = document.createElement("li");
      li.className = "todo__item" + (t.done ? " is-done" : "");
      li.dataset.id = t.id;

      const check = document.createElement("input");
      check.type = "checkbox";
      check.className = "todo__check";
      check.checked = !!t.done;
      check.dataset.action = "toggle";
      check.setAttribute("aria-label", `「${t.text}」を完了にする`);
      li.append(check);

      const actions = document.createElement("div");
      actions.className = "todo__actions";

      if (t.id === editingId) {
        const edit = document.createElement("input");
        edit.type = "text";
        edit.className = "todo__edit";
        edit.value = t.text;
        edit.maxLength = 200;
        edit.setAttribute("aria-label", "ToDo の内容を編集");
        li.append(edit);
        actions.append(button("保存", "save", "todo__btn--accent"),
                       button("キャンセル", "cancel"));
      } else {
        const text = document.createElement("span");
        text.className = "todo__text";
        text.textContent = t.text;
        li.append(text);
        actions.append(button("編集", "edit", "", `「${t.text}」を編集`),
                       button("削除", "delete", "todo__btn--danger", `「${t.text}」を削除`));
      }
      li.append(actions);
      list.append(li);
    }
    const left = todos.filter((t) => !t.done).length;
    count.textContent = todos.length ? `未完了 ${left} 件／全 ${todos.length} 件` : "";
    empty.hidden = todos.length > 0;
  }

  function focusIn(id, selector) {
    const el = list.querySelector(`[data-id="${id}"] ${selector}`);
    if (el) el.focus();
  }

  function commitEdit(id) {
    const li = list.querySelector(`[data-id="${id}"]`);
    const value = li.querySelector(".todo__edit").value.trim();
    if (!value) { alert("内容を入力してください。"); return; }
    todos = todos.map((t) => (t.id === id ? { ...t, text: value, updatedAt: Date.now() } : t));
    editingId = null;
    save(); render();
    focusIn(id, '[data-action="edit"]');
  }

  function cancelEdit(id) {
    editingId = null;
    render();
    focusIn(id, '[data-action="edit"]');
  }

  // ---- 登録 ----
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    todos.push({ id: newId(), text, done: false, createdAt: Date.now() });
    input.value = "";
    save(); render();
    input.focus();
  });

  // ---- 更新（完了切替・編集）・削除 ----
  list.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const id = el.closest(".todo__item").dataset.id;
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    switch (el.dataset.action) {
      case "toggle":
        todo.done = el.checked;
        save(); render();
        focusIn(id, ".todo__check");
        break;
      case "edit":
        editingId = id;
        render();
        focusIn(id, ".todo__edit");
        break;
      case "save":
        commitEdit(id);
        break;
      case "cancel":
        cancelEdit(id);
        break;
      case "delete":
        if (!confirm(`「${todo.text}」を削除しますか？`)) return;
        todos = todos.filter((t) => t.id !== id);
        if (editingId === id) editingId = null;
        save(); render();
        input.focus();
        break;
    }
  });

  // 編集中：Enter で保存、Esc でキャンセル
  list.addEventListener("keydown", (e) => {
    if (!e.target.classList.contains("todo__edit")) return;
    const id = e.target.closest(".todo__item").dataset.id;
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); commitEdit(id); }
    if (e.key === "Escape") { e.stopPropagation(); cancelEdit(id); }
  });

  render();
});
